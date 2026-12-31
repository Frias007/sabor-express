"""Los traductores de las recetas."""

from decimal import Decimal

from rest_framework import serializers

from config.pedidos import Estrellas, Texto
from restaurantes.busqueda import palabras

from .models import (
    CategoriaReceta,
    Ingrediente,
    Receta,
    RecetaIngrediente,
    Unidad,
    ValoracionReceta,
)

# --- Lo que se pide ---


class PedidoDeRecetas(serializers.Serializer):
    q = serializers.CharField(max_length=100, required=False, allow_blank=True)
    categoria = serializers.IntegerField(required=False)


class PedidoPorIngredientes(serializers.Serializer):
    """«?tengo=4,7»: los id de lo que hay en casa, separados por comas."""

    tengo = serializers.RegexField(
        r"^\d+(,\d+)*$",
        max_length=2000,
        required=False,
        allow_blank=True,
        error_messages={"invalid": "Envía los id separados por comas, por ejemplo 4,7."},
    )

    def validate(self, datos):
        return {"tengo": {int(id) for id in datos.get("tengo", "").split(",") if id}}


class PedidoDeIngrediente(serializers.Serializer):
    nombre = Texto(max_length=80)
    cantidad = serializers.DecimalField(max_digits=8, decimal_places=2, min_value=Decimal("0.01"))
    unidad = serializers.ChoiceField(choices=Unidad.choices)

    def validate_nombre(self, nombre):
        if not palabras(nombre):  # Por ejemplo, «...».
            raise serializers.ValidationError("Escribe un nombre.")
        return nombre


def revisar_ingrediente(fila):
    """Revisa una fila. La pantalla muestra un solo aviso para toda la lista, y dice cuál es."""
    pedido = PedidoDeIngrediente(data=fila)
    if pedido.is_valid():
        return pedido.validated_data
    if "nombre" in pedido.errors:
        aviso = "Hay un ingrediente sin nombre o con un nombre muy largo."
    elif "cantidad" in pedido.errors:
        aviso = f"Revisa la cantidad de «{fila['nombre']}»."
    else:
        aviso = f"Elige la unidad de «{fila['nombre']}»."
    raise serializers.ValidationError(aviso)


class PedidoDeReceta(serializers.Serializer):
    """Una receta nueva (RF-17) o la versión de otra, si trae «receta_origen_id» (RF-18)."""

    nombre = Texto(max_length=150, si_falta="Ponle un nombre a tu receta.")
    porciones = serializers.IntegerField(
        min_value=1,
        max_value=100,
        error_messages=dict.fromkeys(
            ("required", "null", "invalid", "min_value", "max_value"),
            "Escribe un número entre 1 y 100.",
        ),
    )
    categorias = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=CategoriaReceta.objects.all(),
        allow_empty=False,
        error_messages=dict.fromkeys(
            ("required", "null", "empty", "not_a_list", "does_not_exist", "incorrect_type"),
            "Elige al menos una categoría.",
        ),
    )
    ingredientes = serializers.ListField(
        child=serializers.DictField(),
        allow_empty=False,
        max_length=100,
        error_messages=dict.fromkeys(
            ("required", "null", "empty", "not_a_list"), "Agrega al menos un ingrediente."
        ),
    )
    preparacion = Texto(max_length=10_000, si_falta="Cuenta cómo se prepara.")
    receta_origen_id = serializers.PrimaryKeyRelatedField(
        queryset=Receta.objects.all(),
        source="receta_origen",
        required=False,
        allow_null=True,
        error_messages=dict.fromkeys(
            ("does_not_exist", "incorrect_type"), "La receta original ya no está."
        ),
    )

    def validate_categorias(self, categorias):
        return list(dict.fromkeys(categorias))

    def validate_ingredientes(self, filas):
        revisadas = [revisar_ingrediente(fila) for fila in filas]
        vistos = set()
        for fila in revisadas:
            # «Huevos» y «huevo» son el mismo ingrediente.
            if (clave := tuple(palabras(fila["nombre"]))) in vistos:
                raise serializers.ValidationError(f"«{fila['nombre']}» está repetido.")
            vistos.add(clave)
        return revisadas

    def validate_preparacion(self, texto):
        """Un paso por línea, sin líneas vacías."""
        return "\n".join(paso.strip() for paso in texto.split("\n") if paso.strip())


class PedidoDeValoracion(serializers.Serializer):
    estrellas = Estrellas()
    comentario = Texto(max_length=1000, allow_blank=True, default="")


# --- Lo que se responde ---


class CategoriaRecetaSerializador(serializers.ModelSerializer):
    class Meta:
        model = CategoriaReceta
        fields = ["id", "nombre"]


class IngredienteSerializador(serializers.ModelSerializer):
    class Meta:
        model = Ingrediente
        fields = ["id", "nombre", "es_basico"]


class IngredienteDeRecetaSerializador(serializers.ModelSerializer):
    """El ingrediente y cuánto lleva la receta."""

    id = serializers.IntegerField(source="ingrediente_id")
    nombre = serializers.CharField(source="ingrediente.nombre")
    es_basico = serializers.BooleanField(source="ingrediente.es_basico")

    class Meta:
        model = RecetaIngrediente
        fields = ["id", "nombre", "es_basico", "cantidad", "unidad"]


class RecetaMencionada(serializers.ModelSerializer):
    """Lo justo para enlazar la original o una versión."""

    autor = serializers.CharField(source="autor.nombre")

    class Meta:
        model = Receta
        fields = ["id", "nombre", "autor"]


class OpinionSerializador(serializers.ModelSerializer):
    autor = serializers.CharField(source="usuario.nombre")

    class Meta:
        model = ValoracionReceta
        fields = ["id", "autor", "estrellas", "comentario"]


class RecetaResumida(serializers.ModelSerializer):
    """Lo que cabe en una tarjeta."""

    autor = serializers.CharField(source="autor.nombre")
    es_mia = serializers.SerializerMethodField()
    categorias = CategoriaRecetaSerializador(many=True)
    valoracion = serializers.SerializerMethodField()
    total_valoraciones = serializers.IntegerField()
    guardada = serializers.BooleanField()

    class Meta:
        model = Receta
        fields = [
            "id",
            "nombre",
            "autor",
            "es_mia",
            "es_tipica",
            "porciones",
            "categorias",
            "valoracion",
            "total_valoraciones",
            "guardada",
        ]

    def get_es_mia(self, receta):
        return receta.autor_id == self.context["usuario"].pk

    def get_valoracion(self, receta):
        # Sin opiniones va vacía, igual que en los restaurantes.
        return float(receta.valoracion) if receta.total_valoraciones else None


class RecetaPosible(RecetaResumida):
    """Un resultado de la búsqueda por ingredientes, con lo que falta comprar (RF-16)."""

    faltan = IngredienteSerializador(many=True)

    class Meta(RecetaResumida.Meta):
        fields = [*RecetaResumida.Meta.fields, "faltan"]


class RecetaCompleta(RecetaResumida):
    """El detalle: ingredientes, preparación, opiniones y de qué receta viene (Figura 9)."""

    ingredientes = IngredienteDeRecetaSerializador(many=True)
    origen = RecetaMencionada(source="receta_origen")
    versiones = serializers.SerializerMethodField()
    opiniones = serializers.SerializerMethodField()
    ya_la_valore = serializers.SerializerMethodField()

    class Meta(RecetaResumida.Meta):
        fields = [
            *RecetaResumida.Meta.fields,
            "ingredientes",
            "preparacion",
            "origen",
            "versiones",
            "opiniones",
            "ya_la_valore",
        ]

    def get_versiones(self, receta):
        versiones = receta.versiones.select_related("autor").order_by("id")
        return RecetaMencionada(versiones, many=True).data

    def get_opiniones(self, receta):
        opiniones = receta.valoraciones.select_related("usuario").order_by("-id")
        return OpinionSerializador(opiniones, many=True).data

    def get_ya_la_valore(self, receta):
        usuario = self.context["usuario"]
        return usuario.is_authenticated and receta.valoraciones.filter(usuario=usuario).exists()
