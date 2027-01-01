"""Los traductores de la ventanilla: leen lo que se pide y escriben la respuesta en JSON."""

import re

from rest_framework import serializers

from config.pedidos import Precio, Texto
from resenas.models import Resena, Visita
from resenas.serializadores import MiResenaSerializador, VisitaSerializador
from ubicacion.punto import PedidoConPunto, PuntoEnElMapa
from usuarios.models import Favorito

from .busqueda import RANGOS_DE_PRECIO
from .fotos import PESO_MAXIMO, es_una_foto
from .horario import se_cruzan
from .models import (
    Categoria,
    Dia,
    FotoRestaurante,
    HorarioRestaurante,
    Producto,
    ReclamoRestaurante,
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


class Telefono(serializers.CharField):
    """«0273-5526335», «273 552 63 35» o «+58 273…» se guardan como «+58 273-5526335»."""

    def __init__(self, **opciones):
        aviso = "Escribe los 11 números, como 0273-1234567."
        avisos = ("required", "null", "blank", "invalid", "max_length")
        super().__init__(max_length=40, error_messages=dict.fromkeys(avisos, aviso), **opciones)

    def to_internal_value(self, dato):
        cifras = re.sub(r"[^0-9]", "", super().to_internal_value(dato))
        cifras = re.sub(r"^(0058|58|0)", "", cifras)
        if len(cifras) != 10:
            self.fail("invalid")
        return f"+58 {cifras[:3]}-{cifras[3:]}"


class PedidoDeLocalAprobado(serializers.Serializer):
    """Los datos de un local ya publicado (RF-20). Si llega el nombre, no se toma en cuenta."""

    descripcion = Texto(max_length=600, si_falta="Cuenta qué se come ahí.")
    direccion = Texto(max_length=200, si_falta="Escribe la dirección.")
    ubicacion = PuntoEnElMapa()
    telefono = Telefono()
    ofrece_delivery = serializers.BooleanField(default=False)
    categorias = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Categoria.objects.all(),
        allow_empty=False,
        error_messages=dict.fromkeys(
            ("required", "null", "empty", "not_a_list", "does_not_exist", "incorrect_type"),
            "Elige al menos un tipo de comida.",
        ),
    )

    def validate_categorias(self, categorias):
        return list(dict.fromkeys(categorias))


class PedidoDeLocal(PedidoDeLocalAprobado):
    """Los datos para registrar un local (RF-19) o corregirlo antes de que lo aprueben."""

    nombre = Texto(max_length=120, si_falta="Escribe el nombre del local.")


class PedidoDeReclamo(serializers.Serializer):
    mensaje = Texto(max_length=500, si_falta="Cuéntanos cómo podemos comprobar que es tuyo.")


class PedidoDeTurno(serializers.Serializer):
    dia = serializers.ChoiceField(choices=Dia.choices)
    abre = serializers.TimeField(input_formats=[HORA])
    cierra = serializers.TimeField(input_formats=[HORA])


class PedidoDeHorario(serializers.Serializer):
    """La semana completa. Una lista vacía deja el local sin horario."""

    horarios = serializers.ListField(
        child=serializers.DictField(),
        max_length=50,
        error_messages=dict.fromkeys(
            ("required", "null", "not_a_list", "max_length"), "Revisa los turnos de la semana."
        ),
    )

    def validate_horarios(self, filas):
        # La pantalla muestra un solo aviso para toda la semana.
        pedido = PedidoDeTurno(data=filas, many=True)
        if not pedido.is_valid():
            raise serializers.ValidationError("Hay un turno sin hora de abrir o de cerrar.")
        if se_cruzan([HorarioRestaurante(**turno) for turno in pedido.validated_data]):
            raise serializers.ValidationError("Hay dos turnos que se cruzan. Revisa las horas.")
        return pedido.validated_data


class PedidoDePlato(serializers.Serializer):
    nombre = Texto(max_length=120, si_falta="Escribe el nombre del plato.")
    precio_usd = Precio(aviso="Escribe un precio mayor que cero, como 8 o 7,50.")
    disponible = serializers.BooleanField(default=True)


class PedidoDeFoto(serializers.Serializer):
    foto = serializers.FileField(
        error_messages=dict.fromkeys(
            ("required", "null", "invalid", "no_name", "empty"), "Elige una foto."
        )
    )

    def validate_foto(self, archivo):
        if archivo.size > PESO_MAXIMO:
            raise serializers.ValidationError("Esa foto pesa mucho. Usa una de 5 MB o menos.")
        if not es_una_foto(archivo):
            raise serializers.ValidationError("Usa una foto en formato JPG, PNG o WebP.")
        return archivo


class PedidoDeOrden(serializers.Serializer):
    fotos = serializers.ListField(child=serializers.IntegerField(), max_length=50)


# --- Lo que se responde ---


class CategoriaSerializador(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = ["id", "nombre"]


class CategoriaConLocales(CategoriaSerializador):
    """Para que la app no ofrezca un tipo de comida que hoy no vende nadie."""

    locales = serializers.IntegerField()

    class Meta(CategoriaSerializador.Meta):
        fields = ["id", "nombre", "locales"]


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
        fields = ["fecha", "valor_bs", "origen"]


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
    """El perfil: la tarjeta más la descripción, el contacto, el horario y el menú (RF-05).

    Los cuatro últimos datos dependen de quién pregunta. Para un visitante van vacíos.
    """

    horarios = HorarioSerializador(many=True)
    productos = PlatoConBolivaresSerializador(many=True)
    conteo_estrellas = serializers.DictField()
    es_mio = serializers.SerializerMethodField()
    es_favorito = serializers.SerializerMethodField()
    mi_ultima_visita = serializers.SerializerMethodField()
    mi_resena = serializers.SerializerMethodField()

    class Meta(RestauranteResumido.Meta):
        fields = [
            *RestauranteResumido.Meta.fields,
            "descripcion",
            "direccion",
            "telefono",
            "horarios",
            "conteo_estrellas",
            "productos",
            "es_mio",
            "es_favorito",
            "mi_ultima_visita",
            "mi_resena",
        ]

    def mias(self, modelo, restaurante):
        """Las filas de esa tabla que unen a la persona con este local."""
        usuario = self.context["usuario"]
        if not usuario.is_authenticated:
            return modelo.objects.none()
        return modelo.objects.filter(usuario=usuario, restaurante=restaurante)

    def get_es_mio(self, restaurante):
        # Con esto, la app no le ofrece al dueño reseñar su propio local (ficha 0006).
        usuario = self.context["usuario"]
        return usuario.is_authenticated and restaurante.dueno_id == usuario.pk

    def get_es_favorito(self, restaurante):
        return self.mias(Favorito, restaurante).exists()

    def get_mi_ultima_visita(self, restaurante):
        visita = self.mias(Visita, restaurante).filter(confirmada=True).order_by("-fecha").first()
        return VisitaSerializador(visita).data["fecha"] if visita else None

    def get_mi_resena(self, restaurante):
        # También si está oculta: su autor debe saber por qué ya no la ve en la lista.
        resena = self.mias(Resena, restaurante).first()
        return MiResenaSerializador(resena).data if resena else None


class RestauranteDelPanel(RestauranteResumido):
    """Un local como lo ve su dueño: todo lo que puede cambiar, y su estado (RF-20)."""

    distancia_km = None
    horarios = HorarioSerializador(many=True)
    productos = PlatoConBolivaresSerializador(many=True)

    class Meta(RestauranteResumido.Meta):
        fields = [
            "id",
            "nombre",
            "estado",
            "descripcion",
            "direccion",
            "ubicacion",
            "telefono",
            "ofrece_delivery",
            "categorias",
            "fotos",
            "horarios",
            "horario_ahora",
            "productos",
            "precio_promedio",
            "valoracion",
            "total_resenas",
        ]


class RestauranteSinDueno(serializers.ModelSerializer):
    class Meta:
        model = Restaurante
        fields = ["id", "nombre", "direccion"]


class MiReclamoSerializador(serializers.ModelSerializer):
    """Un reclamo, como lo ve quien lo envió."""

    nombre = serializers.CharField(source="restaurante.nombre")

    class Meta:
        model = ReclamoRestaurante
        fields = ["id", "restaurante_id", "nombre", "mensaje", "estado", "fecha"]
