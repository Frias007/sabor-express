"""Promedio bayesiano: la nota justa de un restaurante o de una receta (RF-03 y RF-15).

Es como empezar con 10 opiniones prestadas de 4 estrellas. Con una sola reseña pesan más
las prestadas; con cien, casi ni se notan. Así, una reseña de 5 estrellas (4,09) no supera
a cien de 4,7 (4,64).
"""

from decimal import Decimal

PROMEDIO_DE_PARTIDA = Decimal("4.00")
OPINIONES_PRESTADAS = 10


def promedio_bayesiano(suma, cantidad):
    """Recibe la suma de las estrellas y cuántas opiniones son. Responde con dos decimales."""
    prestadas = OPINIONES_PRESTADAS * PROMEDIO_DE_PARTIDA
    return round((prestadas + suma) / (OPINIONES_PRESTADAS + cantidad), 2)
