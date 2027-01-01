"""Los traductores del panel del administrador."""

from rest_framework import serializers

from config.pedidos import Precio, Texto
from recetas.models import Receta
from resenas.models import EstadoResena, Reporte
from resenas.serializadores import ResenaSerializador
from restaurantes.busqueda import palabras
from restaurantes.models import (
    EstadoReclamo,
    EstadoRestaurante,
    ReclamoRestaurante,
    Restaurante,
    TasaCambio,
)
from restaurantes.serializadores import CategoriaSerializador

# --- Lo que se pide ---


def un_estado(*opciones):
    """El estado al que debe pasar algo. Los demás no los decide el administrador."""
    return serializers.ChoiceField(
        choices=opciones,
        error_messages=dict.fromkeys(
            ("required", "null", "blank", "invalid_choice"),
            f"Elige uno de estos: {', '.join(opciones)}.",
        ),
    )


class PedidoParaRestaurante(serializers.Serializer):
    estado = un_estado(
        EstadoRestaurante.ACTIVO, EstadoRestaurante.RECHAZADO, EstadoRestaurante.SUSPENDIDO
    )


class PedidoParaReclamo(serializers.Serializer):
    estado = un_estado(EstadoReclamo.APROBADO, EstadoReclamo.RECHAZADO)


class PedidoParaResena(serializers.Serializer):
    estado = un_estado(EstadoResena.EN_REVISION, EstadoResena.PUBLICADA, EstadoResena.OCULTA)


class PedidoDeTasa(serializers.Serializer):
    valor_bs = Precio(aviso="Escribe cuántos bolívares vale un dólar, como 500 o 512,35.")


def sin_repetir(texto, campo, filas, repetido):
    """Rechaza un nombre que ya está en la lista, aunque cambien los acentos o el plural."""
    buscado = palabras(texto)
    if not buscado:  # Por ejemplo, «...».
        raise serializers.ValidationError("Escribe un nombre.")
    if any(palabras(otro) == buscado for otro in filas.values_list(campo, flat=True)):
        raise serializers.ValidationError(repetido)
    return texto


class PedidoDeCategoria(serializers.Serializer):
    """«otras» son las categorías con las que no se puede repetir."""

    nombre = Texto(max_length=60, si_falta="Escribe el nombre de la categoría.")

    def validate_nombre(self, nombre):
        return sin_repetir(
            nombre, "nombre", self.context["otras"], "Ya existe una categoría con ese nombre."
        )


class PedidoDeTipica(serializers.Serializer):
    es_tipica = serializers.BooleanField()


class PedidoDeRegion(serializers.Serializer):
    estado = Texto(max_length=50, si_falta="Escribe el nombre del estado.")
    saludo = Texto(max_length=100, si_falta="Escribe el saludo.")

    def validate_estado(self, estado):
        return sin_repetir(
            estado, "estado", self.context["otras"], "Ese estado ya está en la lista."
        )


# --- Lo que se responde ---


class RestaurantePorRevisar(serializers.ModelSerializer):
    """Lo que hace falta para decidir si un local es real (RF-22)."""

    dueno = serializers.SerializerMethodField()
    ubicacion = serializers.SerializerMethodField()
    categorias = CategoriaSerializador(many=True)

    class Meta:
        model = Restaurante
        fields = [
            "id",
            "nombre",
            "estado",
            "dueno",
            "descripcion",
            "direccion",
            "ubicacion",
            "telefono",
            "ofrece_delivery",
            "categorias",
        ]

    def get_dueno(self, restaurante):
        return restaurante.dueno.nombre if restaurante.dueno else None

    def get_ubicacion(self, restaurante):
        return {"lat": restaurante.ubicacion.y, "lng": restaurante.ubicacion.x}


class ReclamoPorRevisar(serializers.ModelSerializer):
    """Con el correo de quien reclama, para poder comprobarlo. Solo lo ve el administrador."""

    local = serializers.CharField(source="restaurante.nombre")
    persona = serializers.CharField(source="usuario.nombre")
    correo = serializers.CharField(source="usuario.correo")

    class Meta:
        model = ReclamoRestaurante
        fields = [
            "id",
            "restaurante_id",
            "local",
            "persona",
            "correo",
            "mensaje",
            "estado",
            "fecha",
        ]


class ReportePorAtender(serializers.ModelSerializer):
    persona = serializers.CharField(source="usuario.nombre")

    class Meta:
        model = Reporte
        fields = ["id", "motivo", "persona", "fecha"]


class ResenaReportada(ResenaSerializador):
    """La reseña, de qué local es y por qué la reportaron (RF-23)."""

    es_mia = None
    ya_la_reporte = None
    local = serializers.CharField(source="restaurante.nombre")
    reportes = ReportePorAtender(source="por_atender", many=True)

    class Meta(ResenaSerializador.Meta):
        fields = [
            "id",
            "local",
            "restaurante_id",
            "estado",
            "autor",
            "estrellas",
            "comentario",
            "fecha",
            "visita_verificada",
            "respuesta",
            "reportes",
        ]


class TasaRegistrada(serializers.ModelSerializer):
    """«persona» va vacía si la trajo el servidor."""

    persona = serializers.CharField(source="registrada_por.nombre", default=None)

    class Meta:
        model = TasaCambio
        fields = ["fecha", "valor_bs", "origen", "persona"]


class CategoriaConUso(serializers.Serializer):
    """Sirve para las dos listas: la de restaurantes y la de recetas."""

    id = serializers.IntegerField()
    nombre = serializers.CharField()
    usos = serializers.IntegerField()


class RecetaParaMarcar(serializers.ModelSerializer):
    autor = serializers.CharField(source="autor.nombre")

    class Meta:
        model = Receta
        fields = ["id", "nombre", "autor", "es_tipica"]
