"""Publicar una receta nueva o la versión de otra (RF-17 y RF-18)."""

from django.db import transaction

from restaurantes.busqueda import palabras

from .models import Ingrediente, Receta, RecetaCategoria, RecetaIngrediente


@transaction.atomic
def publicar_receta(autor, categorias, ingredientes, **datos):
    """Guarda la receta y sus filas, todo junto o nada.

    La versión de otra es una receta aparte, que solo recuerda de cuál viene. La original
    no se toca nunca (RN-05).
    """
    receta = Receta.objects.create(autor=autor, **datos)
    RecetaCategoria.objects.bulk_create(
        RecetaCategoria(receta=receta, categoria=categoria) for categoria in categorias
    )
    conocidos = {clave(uno.nombre): uno for uno in Ingrediente.objects.all()}
    RecetaIngrediente.objects.bulk_create(
        RecetaIngrediente(
            receta=receta,
            ingrediente=conocidos.get(clave(fila["nombre"])) or agregar(fila["nombre"]),
            cantidad=fila["cantidad"],
            unidad=fila["unidad"],
        )
        for fila in ingredientes
    )
    return receta


def clave(nombre):
    """«Huevos» y «huevo» son el mismo ingrediente: así la lista no se llena de repetidos."""
    return tuple(palabras(nombre))


def agregar(nombre):
    # Si otra persona lo agregó hace un instante, se usa el suyo.
    return Ingrediente.objects.get_or_create(nombre=nombre)[0]
