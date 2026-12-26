"""Configuración de Django para Sabor Express.

Las claves no se escriben aquí: se leen de las variables de entorno, que son notas
que cada computadora o servicio guarda aparte. Sus nombres están en .env.example.
"""

import os

import dj_database_url
from django.core.exceptions import ImproperlyConfigured


def clave(nombre):
    """Lee una variable de entorno y avisa cuál falta, si no está."""
    try:
        return os.environ[nombre]
    except KeyError:
        raise ImproperlyConfigured(
            f"Falta la variable de entorno {nombre}. Está explicada en .env.example."
        ) from None


SECRET_KEY = clave("DJANGO_SECRET_KEY")
DEBUG = False

# Un módulo por carpeta, como las cajas de la Figura 19.
INSTALLED_APPS = [
    "django.contrib.contenttypes",
    "django.contrib.auth",
    "django.contrib.gis",
    "usuarios",
    "restaurantes",
    "resenas",
    "recetas",
    "administracion",
]

# PostgreSQL con PostGIS. Venga como venga la dirección, se usa el motor geográfico.
DATABASES = {
    "default": dj_database_url.parse(
        clave("DATABASE_URL"), engine="django.contrib.gis.db.backends.postgis"
    )
}

# Los id son números enteros que aumentan solos, como en las Figuras 22 a 24.
DEFAULT_AUTO_FIELD = "django.db.models.AutoField"

# La tabla usuario es la nuestra, no la que trae Django.
AUTH_USER_MODEL = "usuarios.Usuario"

LANGUAGE_CODE = "es-ve"
TIME_ZONE = "America/Caracas"
USE_TZ = True
