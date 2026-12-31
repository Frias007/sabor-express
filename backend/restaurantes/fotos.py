"""Las fotos de los locales viven en Cloudinary (Figura 19: el backend «guarda fotos»).

La clave está en CLOUDINARY_URL, que solo conoce Render. Sin ella todo lo demás funciona:
nada más se avisa que por ahora no se pueden subir fotos.
"""

import logging
import os
import re
from uuid import uuid4

from config.errores import NoDisponible, Rechazado

registro = logging.getLogger(__name__)

FOTOS_POR_LOCAL = 10
PESO_MAXIMO = 5 * 1024 * 1024
# Cómo empieza por dentro un archivo de cada tipo. El nombre no basta: cualquiera lo cambia.
JPG = re.compile(rb"\xff\xd8\xff")
PNG = re.compile(rb"\x89PNG\r\n\x1a\n")
WEBP = re.compile(rb"RIFF....WEBP", re.DOTALL)

CARPETA = "sabor-express"
FORMA_DE_LA_CLAVE = re.compile(r"cloudinary://\w+:[\w-]+@[\w-]+")
# Saca «sabor-express/local-15/3f2a…» de la dirección completa de la foto.
NOMBRE_EN_CLOUDINARY = re.compile(rf"/image/upload/(?:v\d+/)?({CARPETA}/[\w/-]+)\.\w+$")


def es_una_foto(archivo):
    inicio = archivo.read(12)
    archivo.seek(0)
    return any(tipo.match(inicio) for tipo in (JPG, PNG, WEBP))


def clave_lista():
    """Si CLOUDINARY_URL está puesta y tiene la forma correcta. No comprueba que sirva."""
    return bool(
        re.fullmatch(r"cloudinary://\w+:[\w-]+@[\w-]+", os.environ.get("CLOUDINARY_URL", ""))
    )


def subir_foto(restaurante_id, archivo):
    """Guarda la foto en Cloudinary y responde su dirección."""
    if not clave_lista():
        registro.error("Falta CLOUDINARY_URL o está mal escrita. Está explicada en .env.example.")
        raise NoDisponible("Por ahora no se pueden subir fotos. Inténtalo otra vez en un rato.")
    # Se importa aquí porque la librería lee la clave al cargarse y, si está mal escrita, falla:
    # así no tumba el resto de la API.
    from cloudinary import exceptions, uploader

    try:
        guardada = uploader.upload(
            archivo,
            public_id=f"{CARPETA}/local-{restaurante_id}/{uuid4().hex}",
            allowed_formats=["jpg", "png", "webp"],
            # Achica las muy grandes. Las que ya son pequeñas se quedan de su tamaño.
            transformation={"width": 1600, "height": 1600, "crop": "limit"},
            timeout=20,
        )
    except exceptions.BadRequest as error:
        registro.warning("Cloudinary no aceptó una foto: %s", error)
        raise Rechazado("No pudimos abrir esa foto. Prueba con otra, en JPG o PNG.") from None
    except exceptions.Error as error:
        registro.error("Cloudinary no guardó una foto: %s", error)
        raise NoDisponible("No pudimos guardar la foto. Inténtalo otra vez en un rato.") from None
    return guardada["secure_url"]


def borrar_foto(url):
    """La borra de Cloudinary, si la subió la app. Las de la demo se quedan.

    Si Cloudinary no responde, solo se anota: la foto ya no está en el local.
    """
    nombre = NOMBRE_EN_CLOUDINARY.search(url)
    if not (nombre and clave_lista()):
        return
    from cloudinary import exceptions, uploader

    try:
        uploader.destroy(nombre[1], invalidate=True, timeout=20)
    except exceptions.Error as error:
        registro.warning("Quedó una foto sin borrar en Cloudinary (%s): %s", nombre[1], error)
