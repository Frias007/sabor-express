"""Los traductores de la ventanilla: leen lo que se pide y escriben la respuesta en JSON."""

from rest_framework import serializers

from ubicacion.punto import PedidoConPunto

from .busqueda import RANGOS_DE_PRECIO
from .models import (
    Categoria,
    FotoRestaurante,
    HorarioRestaurante,
    Producto,
    Restaurante,
    TasaCambio,
)

HORA = "%H:%M"

# --- Lo que se pide ---


class PedidoDeBusqueda(PedidoConPunto):
    """Los mismos nombres que usa la dirección de la pantalla de resultados."""

    q = serializers.CharField(max_length=100, required=False, allow_blank=True)
    categoria = serializers.IntegerField(required=False)
    abierto = serializers.BooleanField(required=False)
    distancia = serializers.DecimalField(
        max_digits=None, decimal_places=None, min_value=0, max_value=1000, required=False
    )
    precio = serializers.ChoiceField(choices=list(RANGOS_DE_PRECIO), required=False)
    delivery = serializers.BooleanField(required=False)
    orden = serializers.ChoiceField(choices=["valoracion", "cercania"], required=False)


class PedidoDelTop(PedidoConPunto):
    cantidad = serializers.IntegerField(min_value=1, max_value=20, default=5)


# --- Lo que se responde ---


class CategoriaSerializador(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = ["id", "nombre"]


class FotoSerializador(serializers.ModelSerializer):
    class Meta:
        model = FotoRestaurante
        fields = ["id", "url", "orden"]


class HorarioSerializador(serializers.ModelSerializer):
    abre = serializers.TimeField(format=HORA)
    cierra = serializers.TimeField(format=HORA)

    class Meta:
        model = HorarioRestaurante
        fields = ["id", "dia", "abre", "cierra"]


class PlatoSerializador(serializers.ModelSerializer):
    """Un plato con su precio en dólares."""

    class Meta:
        model = Producto
        fields = ["id", "nombre", "precio_usd", "disponible"]


class PlatoConBolivaresSerializador(PlatoSerializador):
    """Un plato con sus dos precios (RF-06). Sin tasa registrada, «precio_bs» va vacío."""

    precio_bs = serializers.SerializerMethodField()

    class Meta(PlatoSerializador.Meta):
        fields = [*PlatoSerializador.Meta.fields, "precio_bs"]

    def get_precio_bs(self, plato):
        tasa = self.context["tasa"]
        return str(plato.precio_bs(tasa.valor_bs)) if tasa else None


class TasaSerializador(serializers.ModelSerializer):
    class Meta:
        model = TasaCambio
        fields = ["fecha", "valor_bs"]


class RestauranteResumido(serializers.ModelSerializer):
    """Lo que cabe en una tarjeta de la lista o del Top."""

    categorias = CategoriaSerializador(many=True)
    fotos = FotoSerializador(many=True)
    ubicacion = serializers.SerializerMethodField()
    distancia_km = serializers.SerializerMethodField()
    horario_ahora = serializers.SerializerMethodField()
    precio_promedio = serializers.FloatField()
    valoracion = serializers.SerializerMethodField()
    total_resenas = serializers.IntegerField()

    class Meta:
        model = Restaurante
        fields = [
            "id",
            "nombre",
            "categorias",
            "fotos",
            "ubicacion",
            "distancia_km",
            "ofrece_delivery",
            "horario_ahora",
            "precio_promedio",
            "valoracion",
            "total_resenas",
        ]

    def get_ubicacion(self, restaurante):
        return {"lat": restaurante.ubicacion.y, "lng": restaurante.ubicacion.x}

    def get_distancia_km(self, restaurante):
        return round(restaurante.distancia.km, 2)

    def get_horario_ahora(self, restaurante):
        return restaurante.horario_en(self.context["ahora"])

    def get_valoracion(self, restaurante):
        # Sin reseñas va vacía: un número aquí parecería una opinión.
        return float(restaurante.calcular_valoracion()) if restaurante.total_resenas else None


class RestauranteEncontrado(RestauranteResumido):
    """Un resultado de búsqueda, con el plato que coincidió con el texto, si hubo uno."""

    plato_encontrado = PlatoSerializador()

    class Meta(RestauranteResumido.Meta):
        fields = [*RestauranteResumido.Meta.fields, "plato_encontrado"]


class RestauranteCompleto(RestauranteResumido):
    """El perfil: la tarjeta más la descripción, el contacto, el horario y el menú (RF-05)."""

    horarios = HorarioSerializador(many=True)
    productos = PlatoConBolivaresSerializador(many=True)
    conteo_estrellas = serializers.DictField()

    class Meta(RestauranteResumido.Meta):
        fields = [
            *RestauranteResumido.Meta.fields,
            "descripcion",
            "direccion",
            "telefono",
            "horarios",
            "conteo_estrellas",
            "productos",
        ]
