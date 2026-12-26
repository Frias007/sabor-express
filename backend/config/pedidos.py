"""Cómo se lee lo que llega por la ventanilla. Lo usan todos los módulos."""

import re

from rest_framework import serializers


def leer(Pedido, request):
    """Revisa los datos del pedido. Si algo no vale, responde 400 y dice qué (RNF-08).

    En una consulta (GET), los datos vienen en la dirección; en lo demás, en el cuerpo.
    """
    datos = request.query_params if request.method == "GET" else request.data
    pedido = Pedido(data=datos)
    pedido.is_valid(raise_exception=True)
    return pedido.validated_data


class Texto(serializers.CharField):
    """Un texto que escribió una persona, sin espacios de más. Los saltos de línea se quedan."""

    def __init__(self, *, si_falta=None, **opciones):
        if si_falta:
            opciones["error_messages"] = dict.fromkeys(("required", "blank", "null"), si_falta)
        super().__init__(**opciones)

    def to_internal_value(self, dato):
        return re.sub(r"[^\S\n]+", " ", super().to_internal_value(dato))


class Estrellas(serializers.IntegerField):
    """De 1 a 5, para un local o una receta."""

    def __init__(self, **opciones):
        avisos = ("required", "null", "invalid", "min_value", "max_value", "max_string_length")
        super().__init__(
            min_value=1,
            max_value=5,
            error_messages=dict.fromkeys(avisos, "Elige de 1 a 5 estrellas."),
            **opciones,
        )
