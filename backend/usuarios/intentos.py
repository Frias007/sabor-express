"""El freno para quien prueba contraseñas al azar (ficha 0005).

Cada intento se anota ANTES de revisar la contraseña, y si acierta se borra. Así, muchos
intentos al mismo tiempo no pasan sin contarse. A los 15 minutos la cuenta vuelve a cero.
"""

from contextlib import suppress
from hashlib import sha256

from django.core.cache import cache
from rest_framework.exceptions import Throttled

ESPERA = 15 * 60
FALLOS_POR_CORREO = 5
# Es más alto porque en un salón o un cibercafé muchas personas comparten la conexión.
FALLOS_POR_CONEXION = 30


def anotar_intento(request, correo):
    """Suma un intento. Si ya van demasiados, responde 429 sin mirar la contraseña."""
    conexion = clave_de_la_conexion(request)
    if (conexion and sumar(conexion) > FALLOS_POR_CONEXION) or (
        sumar(clave_del_correo(correo)) > FALLOS_POR_CORREO
    ):
        raise Throttled(detail="Demasiados intentos. Espera 15 minutos y vuelve a probar.")


def olvidar_intentos(request, correo):
    """Acertó: el correo queda en cero y a la conexión se le descuenta este intento."""
    cache.delete(clave_del_correo(correo))
    if conexion := clave_de_la_conexion(request):
        with suppress(ValueError):  # Justo se cumplieron los 15 minutos: ya no está.
            cache.decr(conexion)


def sumar(clave):
    cache.add(clave, 0, ESPERA)
    try:
        return cache.incr(clave)
    except ValueError:  # Se venció entre una línea y la otra.
        cache.set(clave, 1, ESPERA)
        return 1


def clave_del_correo(correo):
    return "intentos-correo-" + sha256(correo.encode()).hexdigest()


def clave_de_la_conexion(request):
    """La dirección de internet de quien llama, o None si no se sabe (al programar).

    La escribe Cloudflare, que está delante de Render. No se usa «X-Forwarded-For» porque
    cualquiera puede enviarla inventada y Render no la borra.
    """
    direccion = request.headers.get("CF-Connecting-IP")
    return direccion and "intentos-conexion-" + sha256(direccion.encode()).hexdigest()
