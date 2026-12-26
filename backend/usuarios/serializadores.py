"""Los traductores de la cuenta: lo que se pide para entrar y lo que se responde."""

from rest_framework import serializers

from config.pedidos import Texto

from .models import Region, Usuario

LETRAS_DE_LA_CLAVE = 8


class Correo(serializers.EmailField):
    """Un correo en minúsculas, como se guarda en la tabla."""

    def __init__(self, **opciones):
        falta = "Escribe tu correo."
        super().__init__(
            max_length=120,
            error_messages={
                "required": falta,
                "blank": falta,
                "null": falta,
                "invalid": "Revisa el correo: debe verse como nombre@correo.com.",
            },
            **opciones,
        )

    def to_internal_value(self, dato):
        return super().to_internal_value(dato).lower()


class Clave(serializers.CharField):
    """Una contraseña. Se toma tal cual, con sus espacios, y nunca se devuelve (RNF-06)."""

    def __init__(self, **opciones):
        falta = "Escribe tu contraseña."
        super().__init__(
            max_length=128,
            trim_whitespace=False,
            error_messages={
                "required": falta,
                "blank": falta,
                "null": falta,
                "min_length": f"La contraseña lleva {LETRAS_DE_LA_CLAVE} caracteres o más.",
            },
            **opciones,
        )


# --- Lo que se pide ---


class PedidoDeCuenta(serializers.Serializer):
    """Los datos para registrarse. El rol no se pide: toda cuenta nueva es de USUARIO."""

    nombre = Texto(max_length=100, si_falta="Escribe tu nombre.")
    correo = Correo()
    clave = Clave(min_length=LETRAS_DE_LA_CLAVE)
    region_id = serializers.PrimaryKeyRelatedField(
        queryset=Region.objects.all(),
        source="region",
        error_messages=dict.fromkeys(
            ("required", "null", "does_not_exist", "incorrect_type"), "Elige tu estado."
        ),
    )


class PedidoDeSesion(serializers.Serializer):
    correo = Correo()
    clave = Clave()


# --- Lo que se responde ---


class RegionSerializador(serializers.ModelSerializer):
    class Meta:
        model = Region
        fields = ["id", "estado", "saludo"]


class UsuarioSerializador(serializers.ModelSerializer):
    """Lo que la app sabe de quien inició sesión. La clave no está, ni siquiera su hash."""

    region = RegionSerializador()

    class Meta:
        model = Usuario
        fields = ["id", "nombre", "correo", "rol", "region"]
