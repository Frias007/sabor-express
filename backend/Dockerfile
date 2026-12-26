# La receta para empacar el backend. Render la sigue paso a paso y publica el resultado.

# Python 3.13 sobre Debian 13, que trae GDAL 3.10. Con una versión menor que la 3.9,
# Django avisa que no es segura.
FROM python:3.13-slim-trixie

# Que los mensajes salgan enseguida en los Logs de Render.
ENV PYTHONUNBUFFERED=1

# Las tres librerías geográficas que usa GeoDjango: GDAL, GEOS y PROJ.
RUN apt-get update \
    && apt-get install -y --no-install-recommends libgdal36 libgeos-c1t64 libproj25 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Primero la lista de librerías: si no cambia, Docker reutiliza este paso y publica más rápido.
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
RUN python -m compileall -q .

# El programa corre con un usuario sin permisos de administrador.
RUN useradd --system sabor
USER sabor

CMD ["sh", "arrancar.sh"]
