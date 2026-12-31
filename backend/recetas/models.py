"""Tablas de las recetas para cocinar en casa (Figuras 13 y 24)."""

from django.conf import settings
from django.db import models
from django.db.models import Count, Exists, OuterRef, Prefetch, Q, Sum, Value

from resenas.valoracion import PROMEDIO_DE_PARTIDA, promedio_bayesiano


class CategoriaReceta(models.Model):
    """Un grupo de recetas, como «Sopas» o «Desayunos»."""

    nombre = models.CharField(max_length=60)

    class Meta:
        db_table = "categoria_receta"
        verbose_name = "categoría de receta"

    def __str__(self):
        return self.nombre


class Ingrediente(models.Model):
    """Algo que se usa para cocinar. Los básicos (sal, agua y aceite) nunca faltan (RN-07)."""

    nombre = models.CharField(max_length=80, unique=True)
    es_basico = models.BooleanField("es básico", default=False)

    class Meta:
        db_table = "ingrediente"

    def __str__(self):
        return self.nombre


class RecetaQuerySet(models.QuerySet):
    def con_resumen(self, usuario):
        """Trae de una vez el autor, las categorías, cuántas opiniones hay y si la guardó."""
        guardada = Value(False)
        if usuario.is_authenticated:
            guardada = Exists(RecetaGuardada.objects.filter(usuario=usuario, receta=OuterRef("pk")))
        return (
            self.select_related("autor")
            .annotate(total_valoraciones=Count("valoraciones"), guardada=guardada)
            .prefetch_related(Prefetch("categorias", CategoriaReceta.objects.order_by("id")))
        )

    def con_ingredientes(self):
        """Trae también los ingredientes, con la sal, el agua y el aceite al final."""
        filas = RecetaIngrediente.objects.select_related("ingrediente")
        return self.prefetch_related(
            Prefetch("ingredientes", filas.order_by("ingrediente__es_basico", "ingrediente_id"))
        )


class Receta(models.Model):
    """Una receta. Cada paso de la preparación va en su propia línea."""

    nombre = models.CharField(max_length=150)
    preparacion = models.TextField("preparación")
    porciones = models.PositiveSmallIntegerField()
    es_tipica = models.BooleanField("es típica", default=False)
    # Promedio bayesiano ya calculado. Sin opiniones, vale el de partida.
    valoracion = models.DecimalField(
        "valoración", max_digits=3, decimal_places=2, default=PROMEDIO_DE_PARTIDA
    )
    autor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="recetas"
    )
    # De qué receta se copió. La original no se entera ni cambia (RF-18, RN-05).
    receta_origen = models.ForeignKey(
        "self", on_delete=models.SET_NULL, null=True, blank=True, related_name="versiones"
    )
    categorias = models.ManyToManyField(
        CategoriaReceta, through="RecetaCategoria", related_name="recetas"
    )
    guardada_por = models.ManyToManyField(
        settings.AUTH_USER_MODEL, through="RecetaGuardada", related_name="recetas_guardadas"
    )

    objects = RecetaQuerySet.as_manager()

    class Meta:
        db_table = "receta"
        constraints = [
            models.CheckConstraint(condition=Q(porciones__gte=1), name="receta_porciones_minimo_1"),
            models.CheckConstraint(
                condition=Q(valoracion__range=(1, 5)), name="receta_valoracion_de_1_a_5"
            ),
        ]

    def __str__(self):
        return self.nombre

    def recalcular_valoracion(self):
        """Guarda la nota justa con todas sus opiniones (RF-15 y RF-17)."""
        total = self.valoraciones.aggregate(suma=Sum("estrellas", default=0), cuantas=Count("pk"))
        self.valoracion = promedio_bayesiano(total["suma"], total["cuantas"])
        self.save(update_fields=["valoracion"])


class Unidad(models.TextChoices):
    """Las medidas que se pueden usar en una receta."""

    UNIDADES = "unidades"
    G = "g"
    KG = "kg"
    ML = "ml"
    LITROS = "litros"
    TAZAS = "tazas"
    CUCHARADAS = "cucharadas"
    CUCHARADITAS = "cucharaditas"
    PIZCAS = "pizcas"
    DIENTES = "dientes"
    RAMAS = "ramas"


class RecetaIngrediente(models.Model):
    """Cuánto lleva una receta de cada ingrediente."""

    pk = models.CompositePrimaryKey("receta_id", "ingrediente_id")
    receta = models.ForeignKey(Receta, on_delete=models.CASCADE, related_name="ingredientes")
    ingrediente = models.ForeignKey(Ingrediente, on_delete=models.PROTECT)
    cantidad = models.DecimalField(max_digits=8, decimal_places=2)
    unidad = models.CharField(max_length=20, choices=Unidad)

    class Meta:
        db_table = "receta_ingrediente"
        constraints = [
            models.CheckConstraint(
                condition=Q(cantidad__gt=0),
                name="receta_ingrediente_cantidad_positiva",
                violation_error_message="La cantidad debe ser mayor que cero.",
            ),
        ]

    def __str__(self):
        return f"{self.cantidad} {self.unidad} de {self.ingrediente}"


class RecetaCategoria(models.Model):
    """Une cada receta con sus categorías."""

    pk = models.CompositePrimaryKey("receta_id", "categoria_id")
    receta = models.ForeignKey(Receta, on_delete=models.CASCADE)
    # PROTECT: una categoría en uso no se puede borrar.
    categoria = models.ForeignKey(CategoriaReceta, on_delete=models.PROTECT)

    class Meta:
        db_table = "receta_categoria"

    def __str__(self):
        return f"{self.receta}: {self.categoria}"


class ValoracionReceta(models.Model):
    """Las estrellas de una persona a una receta. El comentario es opcional (RF-17)."""

    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="valoraciones_de_recetas"
    )
    receta = models.ForeignKey(Receta, on_delete=models.CASCADE, related_name="valoraciones")
    estrellas = models.PositiveSmallIntegerField()
    comentario = models.TextField(blank=True)

    class Meta:
        db_table = "valoracion_receta"
        verbose_name = "valoración de receta"
        constraints = [
            models.CheckConstraint(
                condition=Q(estrellas__range=(1, 5)),
                name="valoracion_receta_de_1_a_5",
                violation_error_message="Elige de 1 a 5 estrellas.",
            ),
            models.UniqueConstraint(
                fields=["usuario", "receta"],
                name="valoracion_una_por_persona_y_receta",
                violation_error_message="Ya valoraste esta receta.",
            ),
        ]

    def __str__(self):
        return f"{self.estrellas}★ de {self.usuario} a {self.receta}"


class RecetaGuardada(models.Model):
    """Una receta que alguien guardó para después (RF-17)."""

    pk = models.CompositePrimaryKey("usuario_id", "receta_id")
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    receta = models.ForeignKey(Receta, on_delete=models.CASCADE)

    class Meta:
        db_table = "receta_guardada"

    def __str__(self):
        return f"{self.usuario} guardó {self.receta}"
