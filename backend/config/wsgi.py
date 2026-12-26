"""La puerta por donde Gunicorn, que atiende las visitas, le pasa los pedidos a Django."""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

application = get_wsgi_application()
