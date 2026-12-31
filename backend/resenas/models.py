"""Tablas visita, resena, respuesta y reporte (Figuras 12 y 23)."""

from django.conf import settings
from django.db import models
from django.db.models import F, Q
from django.utils import timezone


class Visita(models.Model):
    """Una persona fue al local. Requiere cuenta (RN-01) y respalda su reseña (RN-02)."""

    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="visitas"
    )
    restaurante = models.ForeignKey(
        "restaurantes.Restaurante", on_delete=models.CASCADE, related_name="visitas"
    )
    fecha = models.DateTimeField(default=timezone.now)
    confirmada = models.BooleanField(default=False)

    class Meta:
        db_table = "visita"

    def __str__(self):
        return f"{self.usuario} en {self.restaurante}"


class EstadoResena(models.TextChoices):
    """Los estados de la Figura 16. Solo la oculta deja de contar para la valoración (RN-04)."""

    PUBLICADA = "PUBLICADA", "Publicada"
    REPORTADA = "REPORTADA", "Reportada"
    EN_REVISION = "EN_REVISION", "En revisión"
    OCULTA = "OCULTA", "Oculta"


# Las que se muestran y cuentan. Una reportada sigue a la vista hasta que alguien la revise.
ESTADOS_VISIBLES = [estado for estado in EstadoResena if estado != EstadoResena.OCULTA]


def que_cuentan(desde=""):
    """El filtro de las reseñas que se muestran y suman en la nota.

    Quedan fuera las ocultas (RN-04) y la del propio dueño, si la escribió antes de serlo
    (ficha 0006). «desde» es el camino hasta la reseña cuando se pregunta por el restaurante.
    """
    resena = f"{desde}__" if desde else ""
    dueno = "dueno" if desde else "restaurante__dueno"
    return Q(**{f"{resena}estado__in": ESTADOS_VISIBLES}) & (
        Q(**{f"{dueno}__isnull": True}) | ~Q(**{f"{resena}usuario": F(dueno)})
    )


class ResenaQuerySet(models.QuerySet):
    def visibles(self):
        return self.filter(que_cuentan())


class Resena(models.Model):
    """La opinión de una persona sobre un local, de 1 a 5 estrellas (RF-12)."""

    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="resenas"
    )
    restaurante = models.ForeignKey(
        "restaurantes.Restaurante", on_delete=models.CASCADE, related_name="resenas"
    )
    estrellas = models.PositiveSmallIntegerField()
    comentario = models.TextField()
    fecha = models.DateTimeField(default=timezone.now)
    visita_verificada = models.BooleanField(default=False)
    estado = models.CharField(max_length=20, choices=EstadoResena, default=EstadoResena.PUBLICADA)

    objects = ResenaQuerySet.as_manager()

    class Meta:
        db_table = "resena"
        verbose_name = "reseña"
        constraints = [
            models.CheckConstraint(
                condition=Q(estrellas__range=(1, 5)),
                name="resena_estrellas_de_1_a_5",
                violation_error_message="Elige de 1 a 5 estrellas.",
            ),
            models.CheckConstraint(
                condition=Q(estado__in=EstadoResena.values), name="resena_estado_valido"
            ),
            models.UniqueConstraint(
                fields=["usuario", "restaurante"],
                name="resena_una_por_persona_y_local",
                violation_error_message="Ya dejaste tu reseña de este local.",
            ),
        ]

    def __str__(self):
        return f"{self.estrellas}★ de {self.usuario} a {self.restaurante}"


class Respuesta(models.Model):
    """Lo que contesta el dueño: una sola por reseña (RF-21, RN-03)."""

    resena = models.OneToOneField(Resena, on_delete=models.CASCADE, related_name="respuesta")
    texto = models.TextField()
    fecha = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "respuesta"

    def __str__(self):
        return f"Respuesta a {self.resena}"


class Reporte(models.Model):
    """Aviso de que una reseña es falsa u ofensiva (RF-13). Lo atiende el administrador."""

    resena = models.ForeignKey(Resena, on_delete=models.CASCADE, related_name="reportes")
    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reportes"
    )
    motivo = models.CharField(max_length=200)
    fecha = models.DateTimeField(default=timezone.now)
    atendido = models.BooleanField(default=False)

    class Meta:
        db_table = "reporte"
        constraints = [
            models.UniqueConstraint(
                fields=["resena", "usuario"],
                condition=Q(atendido=False),
                name="reporte_sin_atender_unico",
                violation_error_message="Ya reportaste esta reseña. La estamos revisando.",
            ),
        ]

    def __str__(self):
        return f"{self.usuario} reportó: {self.motivo}"
