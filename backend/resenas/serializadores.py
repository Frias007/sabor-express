from rest_framework import serializers

from .models import Resena, Respuesta


class RespuestaSerializador(serializers.ModelSerializer):
    class Meta:
        model = Respuesta
        fields = ["texto", "fecha"]


class ResenaSerializador(serializers.ModelSerializer):
    """Una reseña con el nombre de su autor. Su correo no se muestra a nadie."""

    autor = serializers.CharField(source="usuario.nombre")
    respuesta = serializers.SerializerMethodField()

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
        ]

    def get_respuesta(self, resena):
        # Django lanza un error si la reseña no tiene respuesta: aquí se convierte en vacío.
        respuesta = getattr(resena, "respuesta", None)
        return RespuestaSerializador(respuesta).data if respuesta else None
