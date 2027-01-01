"""Tablas de los restaurantes, su menú, los reclamos y la tasa del día (Figuras 11 y 22)."""

from decimal import ROUND_HALF_UP, Decimal

from django.conf import settings
from django.contrib.gis.db import models
from django.contrib.gis.db.models.functions import Distance
from django.db.models import Count, Prefetch, Q
from django.utils import timezone

from resenas.models import que_cuentan
from resenas.valoracion import promedio_bayesiano

from .horario import estado_del_horario, le_queda, minuto_de_la_semana

CENTIMOS = Decimal("0.01")
ESTRELLAS = range(1, 6)


class Categoria(models.Model):
    """Un tipo de comida, como «Pizzas» o «Comida criolla»."""

    nombre = models.CharField(max_length=60)

    class Meta:
        db_table = "categoria"
        verbose_name = "categoría"

    def __str__(self):
        return self.nombre


class EstadoRestaurante(models.TextChoices):
    """Los estados de la Figura 15. «Abierto» y «Cerrado» se calculan con el horario."""

    PENDIENTE = "PENDIENTE", "Pendiente"
    ACTIVO = "ACTIVO", "Activo"
    RECHAZADO = "RECHAZADO", "Rechazado"
    SUSPENDIDO = "SUSPENDIDO", "Suspendido"


class RestauranteQuerySet(models.QuerySet):
    def visibles(self):
        """Solo los activos: un restaurante Pendiente no aparece (RN-06)."""
        return self.filter(estado=EstadoRestaurante.ACTIVO)

    def con_resumen(self, punto=None):
        """Trae de una vez la distancia, las estrellas y lo que está en otras tablas.

        Son cinco consultas en total, haya un restaurante o cien. En los paneles no hace
        falta la distancia: sin punto, no se mide.
        """
        estrellas = {
            f"con_{cuantas}": Count(
                "resenas", filter=Q(resenas__estrellas=cuantas) & que_cuentan(desde="resenas")
            )
            for cuantas in ESTRELLAS
        }
        distancia = {"distancia": Distance("ubicacion", punto)} if punto else {}
        return self.annotate(**distancia, **estrellas).prefetch_related(
            "fotos",
            "horarios",
            Prefetch("categorias", Categoria.objects.order_by("id")),
            Prefetch("productos", Producto.objects.order_by("id")),
        )


class Restaurante(models.Model):
    """Un local. Nace Pendiente y no se ve hasta que el administrador lo aprueba (RN-06)."""

    nombre = models.CharField(max_length=120)
    descripcion = models.TextField("descripción")
    direccion = models.CharField("dirección", max_length=200)
    # «geography» mide en metros sobre la Tierra, que es redonda. Va longitud y después latitud.
    ubicacion = models.PointField("ubicación", geography=True)
    telefono = models.CharField(
        "teléfono", max_length=20, help_text="Solo el número público del local."
    )
    ofrece_delivery = models.BooleanField(default=False)
    estado = models.CharField(
        max_length=20, choices=EstadoRestaurante, default=EstadoRestaurante.PENDIENTE
    )
    # Vacío: el local está publicado, pero nadie lo ha reclamado todavía (RF-19).
    dueno = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="restaurantes",
        verbose_name="dueño",
    )
    categorias = models.ManyToManyField(
        Categoria, through="RestauranteCategoria", related_name="restaurantes"
    )

    objects = RestauranteQuerySet.as_manager()

    class Meta:
        db_table = "restaurante"
        constraints = [
            models.CheckConstraint(
                condition=Q(estado__in=EstadoRestaurante.values), name="restaurante_estado_valido"
            ),
        ]

    def __str__(self):
        return self.nombre

    # Lo que sigue usa lo que trae «con_resumen».

    @property
    def conteo_estrellas(self):
        """Cuántas personas dieron cada cantidad de estrellas, sin las reseñas ocultas."""
        return {cuantas: getattr(self, f"con_{cuantas}") for cuantas in ESTRELLAS}

    @property
    def total_resenas(self):
        return sum(self.conteo_estrellas.values())

    def calcular_valoracion(self):
        """La nota justa (RF-03): el promedio bayesiano de sus reseñas (Figura 11)."""
        suma = sum(cuantas * veces for cuantas, veces in self.conteo_estrellas.items())
        return promedio_bayesiano(suma, self.total_resenas)

    @property
    def precio_promedio(self):
        """El promedio de los platos disponibles, o None si no hay ninguno."""
        precios = [plato.precio_usd for plato in self.productos.all() if plato.disponible]
        if not precios:
            return None
        return (sum(precios) / len(precios)).quantize(CENTIMOS, ROUND_HALF_UP)

    def horario_en(self, momento):
        """Si está abierto en ese momento y a qué hora cambia (Figura 15)."""
        return estado_del_horario(self.horarios.all(), momento)


class RestauranteCategoria(models.Model):
    """Une cada restaurante con sus tipos de comida."""

    pk = models.CompositePrimaryKey("restaurante_id", "categoria_id")
    restaurante = models.ForeignKey(Restaurante, on_delete=models.CASCADE)
    # PROTECT: una categoría en uso no se puede borrar.
    categoria = models.ForeignKey(Categoria, on_delete=models.PROTECT)

    class Meta:
        db_table = "restaurante_categoria"

    def __str__(self):
        return f"{self.restaurante}: {self.categoria}"


class Producto(models.Model):
    """Un plato del menú, con su precio en dólares (RF-06)."""

    restaurante = models.ForeignKey(Restaurante, on_delete=models.CASCADE, related_name="productos")
    nombre = models.CharField(max_length=120)
    precio_usd = models.DecimalField("precio en $", max_digits=10, decimal_places=2)
    disponible = models.BooleanField(default=True)

    class Meta:
        db_table = "producto"
        constraints = [
            models.CheckConstraint(
                condition=Q(precio_usd__gte=0),
                name="producto_precio_no_negativo",
                violation_error_message="El precio no puede ser negativo.",
            ),
        ]

    def __str__(self):
        return self.nombre

    def precio_bs(self, tasa):
        """El precio en bolívares, con la tasa que se le dé (RF-06, Figura 11)."""
        return (self.precio_usd * tasa).quantize(CENTIMOS, ROUND_HALF_UP)


class FotoRestaurante(models.Model):
    """Una foto del local. La foto vive en Cloudinary; aquí solo se guarda su enlace."""

    restaurante = models.ForeignKey(Restaurante, on_delete=models.CASCADE, related_name="fotos")
    url = models.URLField(max_length=255)
    orden = models.PositiveSmallIntegerField(help_text="1 es la foto principal.")

    class Meta:
        db_table = "foto_restaurante"
        ordering = ["orden"]
        constraints = [
            models.UniqueConstraint(fields=["restaurante", "orden"], name="foto_orden_unico"),
        ]

    def __str__(self):
        return f"Foto {self.orden} de {self.restaurante}"


class Dia(models.IntegerChoices):
    """Los días, numerados igual que en Python."""

    LUNES = 0, "Lunes"
    MARTES = 1, "Martes"
    MIERCOLES = 2, "Miércoles"
    JUEVES = 3, "Jueves"
    VIERNES = 4, "Viernes"
    SABADO = 5, "Sábado"
    DOMINGO = 6, "Domingo"


class HorarioRestaurante(models.Model):
    """Un turno de atención. Un día sin filas está cerrado y uno con dos turnos tiene dos filas.

    Si «cierra» es menor que «abre», el local cierra al día siguiente: 18:00 a 02:00
    termina de madrugada. Si las dos horas son iguales, abre las 24 horas.
    """

    restaurante = models.ForeignKey(Restaurante, on_delete=models.CASCADE, related_name="horarios")
    dia = models.PositiveSmallIntegerField("día", choices=Dia)
    abre = models.TimeField()
    cierra = models.TimeField()

    class Meta:
        db_table = "horario_restaurante"
        ordering = ["dia", "abre"]
        constraints = [
            models.CheckConstraint(condition=Q(dia__in=Dia.values), name="horario_dia_valido"),
            models.UniqueConstraint(
                fields=["restaurante", "dia", "abre"], name="horario_turno_unico"
            ),
        ]

    def __str__(self):
        return f"{self.restaurante}: {self.get_dia_display()} de {self.abre} a {self.cierra}"

    def incluye(self, momento):
        """Dice si el local está abierto en ese momento, gracias a este turno (Figura 15)."""
        return le_queda(self, minuto_de_la_semana(momento)) > 0


class EstadoReclamo(models.TextChoices):
    PENDIENTE = "PENDIENTE", "Pendiente"
    APROBADO = "APROBADO", "Aprobado"
    RECHAZADO = "RECHAZADO", "Rechazado"


class ReclamoRestaurante(models.Model):
    """Alguien pide ser el dueño de un local que ya está publicado (RF-19).

    Mientras el reclamo está Pendiente, esa persona no puede editar el local: el permiso
    lo da «restaurante.dueno», que solo cambia cuando el administrador aprueba.
    """

    restaurante = models.ForeignKey(Restaurante, on_delete=models.CASCADE, related_name="reclamos")
    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reclamos"
    )
    mensaje = models.TextField()
    estado = models.CharField(max_length=20, choices=EstadoReclamo, default=EstadoReclamo.PENDIENTE)
    fecha = models.DateTimeField(default=timezone.now)
    revisado_por = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="reclamos_revisados",
    )

    class Meta:
        db_table = "reclamo_restaurante"
        constraints = [
            models.CheckConstraint(
                condition=Q(estado__in=EstadoReclamo.values), name="reclamo_estado_valido"
            ),
            models.CheckConstraint(
                condition=Q(estado=EstadoReclamo.PENDIENTE, revisado_por__isnull=True)
                | (~Q(estado=EstadoReclamo.PENDIENTE) & Q(revisado_por__isnull=False)),
                name="reclamo_decidido_por_alguien",
                violation_error_message="Un reclamo decidido debe decir quién lo revisó.",
            ),
            models.UniqueConstraint(
                fields=["restaurante", "usuario"],
                condition=Q(estado=EstadoReclamo.PENDIENTE),
                name="reclamo_pendiente_unico",
                violation_error_message="Ya reclamaste este local. Lo estamos revisando.",
            ),
        ]

    def __str__(self):
        return f"{self.usuario} reclama {self.restaurante}"


class OrigenTasa(models.TextChoices):
    """De dónde salió la tasa (ficha 0014)."""

    BCV = "BCV", "BCV automática"
    MANUAL = "MANUAL", "Manual"


class TasaCambioQuerySet(models.QuerySet):
    def vigente(self):
        """La última que se guardó, o None si todavía no hay ninguna."""
        return self.order_by("-fecha").first()


class TasaCambio(models.Model):
    """Cuántos bolívares vale un dólar en una fecha (RF-06).

    La trae sola el servidor (tasa.py) o la registra el administrador. Hay una por día.
    """

    fecha = models.DateField(unique=True)
    valor_bs = models.DecimalField("valor en Bs", max_digits=10, decimal_places=2)
    origen = models.CharField(max_length=20, choices=OrigenTasa)
    # Vacío: la trajo el servidor, no una persona.
    registrada_por = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="tasas_registradas",
    )

    objects = TasaCambioQuerySet.as_manager()

    class Meta:
        db_table = "tasa_cambio"
        verbose_name = "tasa de cambio"
        get_latest_by = "fecha"
        constraints = [
            models.CheckConstraint(
                condition=Q(valor_bs__gt=0),
                name="tasa_valor_positivo",
                violation_error_message="La tasa debe ser mayor que cero.",
            ),
            models.CheckConstraint(
                condition=Q(origen=OrigenTasa.BCV, registrada_por__isnull=True)
                | Q(origen=OrigenTasa.MANUAL, registrada_por__isnull=False),
                name="tasa_con_su_origen",
                violation_error_message="Una tasa manual debe decir quién la registró.",
            ),
        ]

    def __str__(self):
        return f"{self.fecha}: Bs {self.valor_bs}"
