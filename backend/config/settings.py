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

# Django solo atiende a quien llega por esta dirección. Render la escribe sola en su servidor.
ALLOWED_HOSTS = [os.environ.get("RENDER_EXTERNAL_HOSTNAME", "localhost")]

# Render recibe la visita por HTTPS y se la pasa a Django por dentro, con esta nota.
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"

# Un módulo por carpeta, como las cajas de la Figura 19.
INSTALLED_APPS = [
    "django.contrib.contenttypes",
    "django.contrib.auth",
    "django.contrib.gis",
    "rest_framework",
    "rest_framework.authtoken",  # La tabla de los tokens de sesión (ficha 0005).
    "corsheaders",
    "usuarios",
    "restaurantes",
    "resenas",
    "recetas",
    "ubicacion",
    "administracion",
]

# Pasos por los que pasa cada pedido antes de llegar a su función.
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    # Va antes que CommonMiddleware, para que toda respuesta salga con el permiso de CORS.
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
]

# Django REST Framework: la ventanilla recibe y entrega solo JSON. Cualquiera puede consultar,
# pero para guardar algo hace falta la sesión (RNF-06). Cada vista puede pedir más que eso.
REST_FRAMEWORK = {
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_PARSER_CLASSES": ["rest_framework.parsers.JSONParser"],
    "DEFAULT_AUTHENTICATION_CLASSES": ["usuarios.sesion.SesionConToken"],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticatedOrReadOnly"],
    "EXCEPTION_HANDLER": "config.errores.responder_error",
}

# La memoria rápida del servidor, donde se cuentan los intentos de inicio de sesión. Alcanza
# porque Gunicorn usa un solo proceso (arrancar.sh). Con varios haría falta una compartida.
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        "OPTIONS": {"MAX_ENTRIES": 10_000},
    }
}

# CORS: qué páginas web pueden usar la API desde el navegador de una persona. Solo la nuestra
# y sus vistas previas, que Netlify numera como el pull request. Nunca todas.
CORS_ALLOWED_ORIGINS = ["https://sabor-express-barinas.netlify.app"]
CORS_ALLOWED_ORIGIN_REGEXES = [
    r"^https://deploy-preview-[0-9]+--sabor-express-barinas\.netlify\.app$",
]

# PostgreSQL con PostGIS. Venga como venga la dirección, se usa el motor geográfico.
DATABASES = {
    "default": dj_database_url.parse(
        clave("DATABASE_URL"),
        engine="django.contrib.gis.db.backends.postgis",
        # La conexión se reutiliza un minuto, porque abrir una nueva en cada pedido es lento.
        conn_max_age=60,
        conn_health_checks=True,
        # En la nube, los datos viajan cifrados o no viajan (RNF-06).
        ssl_require="RENDER" in os.environ,
    )
}
# Si la base no contesta en 10 segundos, se avisa en vez de esperar para siempre.
DATABASES["default"].setdefault("OPTIONS", {})["connect_timeout"] = 10

# Los id son números enteros que aumentan solos, como en las Figuras 22 a 24.
DEFAULT_AUTO_FIELD = "django.db.models.AutoField"

# La tabla usuario es la nuestra, no la que trae Django.
AUTH_USER_MODEL = "usuarios.Usuario"

LANGUAGE_CODE = "es-ve"
TIME_ZONE = "America/Caracas"
USE_TZ = True

# Los avisos y errores salen por la consola, que en Render se lee en la pestaña Logs.
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"consola": {"class": "logging.StreamHandler"}},
    "root": {"handlers": ["consola"], "level": "INFO"},
}
