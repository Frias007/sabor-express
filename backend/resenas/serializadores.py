"""Los traductores de las visitas, las reseñas y los reportes."""

from django.db import models
from rest_framework import serializers

from config.pedidos import Estrellas, Texto

from .models import Reporte, Resena, Respuesta, Visita

# --- Lo que se pide ---


class PedidoDeVisita(serializers.Serializer):
    restaurante_id = serializers.IntegerField()


class PedidoDeResena(serializers.Serializer):
    estrellas = Estrellas()
    comentario = Texto(max_length=1000, si_falta="Cuéntanos cómo te fue.")


class Motivo(models.TextChoices):
    """Por qué se reporta una reseña (RF-13)."""

    FALSA = "falsa", "Es falsa"
    OFENSIVA = "ofensiva", "Es ofensiva"


class PedidoDeReporte(serializers.Serializer):
    motivo = serializers.ChoiceField(
        choices=Motivo.choices,
        error_messages=dict.fromkeys(
            ("required", "null", "blank", "invalid_choice"), "Elige un motivo."
        ),
    )
    detalle = Texto(max_length=180, required=False, allow_blank=True)

    def validate(self, datos):
        # La tabla tiene una sola columna: «Es falsa: nunca vino al local».
        partes = [Motivo(datos["motivo"]).label, datos.get("detalle")]
        return {"motivo": ": ".join(filter(None, partes))}


class PedidoDeRespuesta(serializers.Serializer):
    texto = Texto(max_length=1000, si_falta="Escribe tu respuesta.")


# --- Lo que se responde ---


class VisitaSerializador(serializers.ModelSerializer):
    class Meta:
        model = Visita
        fields = ["id", "restaurante_id", "fecha", "confirmada"]


class RespuestaSerializador(serializers.ModelSerializer):
    class Meta:
        model = Respuesta
        fields = ["texto", "fecha"]


class ResenaSerializador(serializers.ModelSerializer):
    """Una reseña con el nombre de su autor. Su correo no se muestra a nadie."""

    autor = serializers.CharField(source="usuario.nombre")
    respuesta = serializers.SerializerMethodField()
    es_mia = serializers.SerializerMethodField()
    ya_la_reporte = serializers.SerializerMethodField()

    class Meta:
        model = Resena
        fields = [
            "id",
            "autor",
            "estrellas",
            "comentario",
            "fecha",
            "visita_verificada",
            "respuesta",
            "es_mia",
            "ya_la_reporte",
        ]

    def get_respuesta(self, resena):
        # Django lanza un error si la reseña no tiene respuesta: aquí se convierte en vacío.
        respuesta = getattr(resena, "respuesta", None)
        return RespuestaSerializador(respuesta).data if respuesta else None

    def get_es_mia(self, resena):
        return resena.usuario_id == self.context["usuario"].pk

    def get_ya_la_reporte(self, resena):
        return resena.pk in self.context["mis_reportes"]


class MiResenaSerializador(serializers.ModelSerializer):
    """La reseña que ve su propio autor, con su estado (Figura 16)."""

    class Meta:
        model = Resena
        fields = ["id", "estrellas", "comentario", "fecha", "visita_verificada", "estado"]


class ReporteSerializador(serializers.ModelSerializer):
    class Meta:
        model = Reporte
        fields = ["id", "motivo", "fecha"]
