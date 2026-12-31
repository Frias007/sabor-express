"""El punto desde donde se mide la distancia hasta cada restaurante (RF-08)."""

from django.contrib.gis.geos import Point
from rest_framework import serializers

# Mientras la persona no dé permiso de ubicación, se mide desde aquí (RNF-07).
LATITUD_PLAZA_BOLIVAR = 8.6314
LONGITUD_PLAZA_BOLIVAR = -70.2092


def crear_punto(latitud, longitud):
    """PostGIS pide primero la longitud. El 4326 es el sistema de coordenadas del GPS."""
    return Point(float(longitud), float(latitud), srid=4326)


def coordenada(limite, required=False):
    # Se lee como decimal porque así se rechazan «nan» e «infinito», que no son un lugar.
    return serializers.DecimalField(
        max_digits=None,
        decimal_places=None,
        min_value=-limite,
        max_value=limite,
        required=required,
    )


class PedidoConPunto(serializers.Serializer):
    """Lee «lat» y «lng» de la dirección. Solo sirven para medir: no se guardan (RNF-07)."""

    lat = coordenada(90)
    lng = coordenada(180)

    def validate(self, datos):
        latitud, longitud = datos.pop("lat", None), datos.pop("lng", None)
        if (latitud is None) != (longitud is None):
            raise serializers.ValidationError("Envía lat y lng juntas, o ninguna de las dos.")
        if latitud is None:
            latitud, longitud = LATITUD_PLAZA_BOLIVAR, LONGITUD_PLAZA_BOLIVAR
        return {**datos, "punto": crear_punto(latitud, longitud)}


class DosCoordenadas(serializers.Serializer):
    lat = coordenada(90, required=True)
    lng = coordenada(180, required=True)


class PuntoEnElMapa(serializers.Field):
    """Dónde queda un local: {"lat": 8.62, "lng": -70.21}. Este sí se guarda (RF-19, RF-20)."""

    default_error_messages = dict.fromkeys(
        ("required", "null", "invalid"), "Toca el mapa para marcar dónde queda."
    )

    def to_internal_value(self, dato):
        coordenadas = DosCoordenadas(data=dato)
        if not coordenadas.is_valid():
            self.fail("invalid")
        return crear_punto(coordenadas.validated_data["lat"], coordenadas.validated_data["lng"])
