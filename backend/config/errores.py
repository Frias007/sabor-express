"""Las respuestas cuando un pedido no se puede cumplir."""

from contextlib import contextmanager

from django.db import IntegrityError, transaction
from psycopg.errors import UniqueViolation
from rest_framework.exceptions import APIException, NotAuthenticated
from rest_framework.views import exception_handler


class Rechazado(APIException):
    """400: algo no cuadra, pero no es culpa de un solo dato."""

    status_code = 400


class Conflicto(APIException):
    """409: los datos están bien, pero chocan con algo que ya existe."""

    status_code = 409


class NoDisponible(APIException):
    """503: falla un servicio de afuera, como el de las fotos. No es culpa de la persona."""

    status_code = 503


@contextmanager
def una_sola_vez(mensaje):
    """Guarda algo que no se puede repetir. Si ya estaba, responde 409 con ese mensaje.

    Quien decide es PostgreSQL, con sus reglas de «único». Así, dos toques al mismo tiempo
    no se cuelan entre la pregunta «¿ya existe?» y el momento de guardar.
    """
    try:
        with transaction.atomic():
            yield
    except IntegrityError as error:
        if isinstance(error.__cause__, UniqueViolation):
            raise Conflicto(mensaje) from None
        raise


def responder_error(error, contexto):
    """Lo mismo que hace DRF, pero invita a entrar con nuestras palabras (RNF-12)."""
    if isinstance(error, NotAuthenticated):
        error.detail = "Inicia sesión para continuar."
    return exception_handler(error, contexto)
