#!/bin/sh
# Lo que hace el servidor al encenderse. El plan gratis de Render no trae consola,
# así que las tablas y la demo se preparan aquí. Repetirlo no daña nada.

# Si un paso falla, se detiene: Render deja en línea la versión anterior.
set -e

python manage.py migrate --noinput   # crea o actualiza las tablas que falten
python manage.py cargar_demo         # solo llena una base vacía

# Gunicorn atiende las visitas: hasta cuatro a la vez, con poca memoria. Es un solo proceso
# porque los intentos de inicio de sesión se cuentan en su memoria (ficha 0005).
exec gunicorn config.wsgi --bind "0.0.0.0:${PORT:-10000}" --workers 1 --threads 4 \
    --worker-tmp-dir /dev/shm --no-control-socket
