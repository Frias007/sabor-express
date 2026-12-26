"""Buscar, filtrar y ordenar restaurantes (RF-01 a RF-04).

PostgreSQL hace lo que sabe hacer mejor: medir distancias, contar estrellas y descartar.
Python hace lo que depende del idioma o del reloj: comparar palabras y mirar el horario.
"""

import re
import unicodedata
from decimal import ROUND_HALF_UP, Decimal

from django.contrib.gis.measure import D

from .models import Restaurante

# Rangos del filtro de precio, según el precio promedio del menú disponible.
RANGOS_DE_PRECIO = {
    "hasta-10": lambda precio: precio <= 10,
    "10-a-15": lambda precio: 10 < precio <= 15,
    "mas-de-15": lambda precio: precio > 15,
}


def palabras(texto):
    """Quita mayúsculas, acentos y la «s» final: «Pizzas» y «pizza» son lo mismo."""
    separado = unicodedata.normalize("NFD", texto.lower())
    sin_acentos = "".join(letra for letra in separado if not unicodedata.combining(letra))
    return [
        palabra.removesuffix("s") if len(palabra) > 3 else palabra
        for palabra in re.findall(r"[a-z0-9]+", sin_acentos)
    ]


def contiene_todas(texto, buscadas):
    """Verdadero si cada palabra buscada comienza alguna palabra del texto."""
    presentes = palabras(texto)
    return all(any(una.startswith(buscada) for una in presentes) for buscada in buscadas)


def coincide(restaurante, buscadas):
    """Busca por plato, nombre o tipo de comida (RF-01) y anota el plato encontrado."""
    restaurante.plato_encontrado = None
    if not buscadas:
        return True
    for plato in restaurante.productos.all():
        if plato.disponible and contiene_todas(plato.nombre, buscadas):
            restaurante.plato_encontrado = plato
            return True
    tipos = " ".join(categoria.nombre for categoria in restaurante.categorias.all())
    return contiene_todas(f"{restaurante.nombre} {tipos}", buscadas)


def esta_en_el_rango(restaurante, rango):
    # Sin platos no hay precio promedio: el local no entra en ningún rango.
    promedio = restaurante.precio_promedio
    return promedio is not None and RANGOS_DE_PRECIO[rango](promedio)


def ordenar(restaurantes, orden="valoracion"):
    """Primero la mejor nota y, si empatan, el más cercano (RF-03). Con «cercania», al revés."""

    def clave(restaurante):
        # Se compara la nota con un decimal, que es la que la gente ve en pantalla.
        nota = restaurante.calcular_valoracion().quantize(Decimal("0.1"), ROUND_HALF_UP)
        por_nota, por_cercania = -nota, restaurante.distancia.km
        if orden == "cercania":
            return por_cercania, por_nota, restaurante.pk
        return por_nota, por_cercania, restaurante.pk

    return sorted(restaurantes, key=clave)


def buscar_restaurantes(
    punto,
    ahora,
    q="",
    categoria=None,
    abierto=False,
    distancia=None,
    precio=None,
    delivery=False,
    orden="valoracion",
):
    """Los restaurantes que cumplen todo lo que se pidió, ya ordenados."""
    consulta = Restaurante.objects.visibles().con_resumen(punto)
    if categoria is not None:
        consulta = consulta.filter(categorias=categoria)
    if distancia is not None:
        consulta = consulta.filter(ubicacion__dwithin=(punto, D(km=float(distancia))))
    if delivery:
        consulta = consulta.filter(ofrece_delivery=True)

    buscadas = palabras(q)
    encontrados = [
        restaurante
        for restaurante in consulta
        if coincide(restaurante, buscadas)
        and (not abierto or restaurante.horario_en(ahora)["abierto"])
        and (precio is None or esta_en_el_rango(restaurante, precio))
    ]
    return ordenar(encontrados, orden)


def top_de_lugares(punto, cantidad):
    """Los mejor valorados por la gente (RF-04). Sin reseñas todavía no se entra al Top."""
    consulta = Restaurante.objects.visibles().con_resumen(punto)
    return ordenar(local for local in consulta if local.total_resenas > 0)[:cantidad]
