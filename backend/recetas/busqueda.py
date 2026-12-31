"""Buscar recetas por nombre o por lo que hay en casa (RF-15 y RF-16)."""

from decimal import ROUND_HALF_UP, Decimal

from restaurantes.busqueda import contiene_todas, palabras

from .models import Receta

FALTANTES_PERMITIDOS = 2


def orden_por_valoracion(receta):
    """Primero la mejor nota; si empatan, la que tiene más opiniones (RF-15)."""
    # Se compara con un decimal, que es la nota que la gente ve en pantalla.
    nota = receta.valoracion.quantize(Decimal("0.1"), ROUND_HALF_UP)
    return -nota, -receta.total_valoraciones, palabras(receta.nombre), receta.pk


def buscar_recetas(usuario, q="", categoria=None):
    consulta = Receta.objects.con_resumen(usuario)
    if categoria is not None:
        consulta = consulta.filter(categorias=categoria)
    buscadas = palabras(q)
    return sorted(
        (receta for receta in consulta if contiene_todas(receta.nombre, buscadas)),
        key=orden_por_valoracion,
    )


def buscar_por_ingredientes(usuario, tengo):
    """Compara lo que hay en casa con cada receta y anota qué falta (RN-07, Figura 17).

    Quedan las que tienen 2 faltantes o menos, primero las completas. La sal, el agua y el
    aceite no cuentan. Si empatan, va antes la que usa más de lo que la persona marcó.
    """
    encontradas = []
    for receta in Receta.objects.con_resumen(usuario).con_ingredientes():
        necesarios = [
            fila.ingrediente for fila in receta.ingredientes.all() if not fila.ingrediente.es_basico
        ]
        receta.faltan = [uno for uno in necesarios if uno.pk not in tengo]
        if len(receta.faltan) <= FALTANTES_PERMITIDOS:
            coinciden = len(necesarios) - len(receta.faltan)
            orden = len(receta.faltan), -coinciden, orden_por_valoracion(receta)
            encontradas.append((orden, receta))
    # El orden termina en el id, que no se repite: nunca hace falta comparar dos recetas.
    return [receta for _, receta in sorted(encontradas)]
