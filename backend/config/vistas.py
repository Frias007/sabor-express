"""La dirección de prueba: dice si Django y la base de datos se están hablando."""

import logging

from django.db import Error, connection
from django.http import JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_safe

from restaurantes.fotos import clave_lista
from restaurantes.models import EstadoRestaurante, Restaurante

registro = logging.getLogger(__name__)


@never_cache
@require_safe
def salud(request):
    """GET /salud: consulta la base de verdad y cuenta los restaurantes que se ven en la app."""
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT postgis_lib_version()")
            version = cursor.fetchone()[0]
        activos = Restaurante.objects.filter(estado=EstadoRestaurante.ACTIVO).count()
    except Error:
        # El detalle queda en los Logs: puede nombrar el servidor y no debe verlo cualquiera.
        registro.exception("La dirección de prueba no pudo consultar la base de datos.")
        return responder({"django": "funciona", "base_de_datos": "sin conexión"}, status=503)
    return responder(
        {
            "django": "funciona",
            "base_de_datos": "conectada",
            "postgis": version,
            "restaurantes_activos": activos,
            "fotos": "clave lista" if clave_lista() else "falta CLOUDINARY_URL o está mal escrita",
        }
    )


def responder(datos, status=200):
    # Con ensure_ascii=False, las tildes se leen bien en el navegador.
    return JsonResponse(datos, status=status, json_dumps_params={"ensure_ascii": False})
