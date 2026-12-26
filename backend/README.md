# Backend · capa de lógica

Es la cocina de Sabor Express. Recibe los pedidos que llegan por la ventanilla (la API REST), aplica las reglas de negocio y busca o guarda los datos en la despensa (PostgreSQL).

**Estado:** publicado en Render y conectado a Supabase, con las 22 tablas y los datos de la demo. La API REST ya responde lo de restaurantes (RF-01 a RF-09). Faltan la cuenta, las recetas y la gestión (RF-10 a RF-25).

**Tecnología:** Python 3.13, Django 5.2 LTS, Django REST Framework y GeoDjango. Se publica en Render con Docker.

## Módulos

Cada carpeta es una caja de la capa de lógica en la Figura 19 (diagrama de componentes). En Django, a cada módulo se le llama *app*: una parte del proyecto con un solo tema.

| Carpeta | Caja en la Figura 19 | Requisitos principales |
|---|---|---|
| [usuarios](usuarios/README.md) | Usuarios y sesiones | RF-10, RF-14, RF-25 |
| [restaurantes](restaurantes/README.md) | Restaurantes y menú | RF-01 a RF-06, RF-19, RF-20 |
| [resenas](resenas/README.md) | Reseñas y moderación | RF-07, RF-11, RF-12, RF-13, RF-21 |
| [recetas](recetas/README.md) | Recetas e ingredientes | RF-15 a RF-18 |
| [ubicacion](ubicacion/README.md) | Ubicación (GeoDjango) | RF-08, RF-09 |
| [administracion](administracion/README.md) | Administración | RF-22, RF-23, RF-24 |

Los 25 requisitos funcionales aparecen una sola vez en esta tabla. Cuando un módulo ayuda a otro, su README lo dice.

## La ventanilla: la API REST

Cada dirección es un pedido que React puede hacer. Todas empiezan por `https://sabor-express-api-gg2f.onrender.com` y responden en **JSON**, un texto ordenado en pares de nombre y valor. Las de esta tabla son públicas y se pueden abrir en el navegador.

| Pedido | Qué responde | Requisitos |
|---|---|---|
| `GET /restaurantes` | Los restaurantes que cumplen la búsqueda, ordenados | RF-01 a RF-04, RF-08 |
| `GET /restaurantes/top` | Los mejor valorados. `cantidad` va de 1 a 20; si falta, son 5 | RF-04 |
| `GET /restaurantes/{id}` | El perfil, el menú en $ y Bs, la distancia y las coordenadas para la ruta | RF-05, RF-06, RF-08, RF-09 |
| `GET /restaurantes/{id}/resenas` | Sus reseñas, de la más nueva a la más vieja | RF-07 |
| `GET /categorias` | Los tipos de comida, para el filtro | RF-02 |
| `GET /tasa` | Cuántos bolívares vale un dólar, según la última tasa registrada | RF-06 |
| `GET /salud` | Si Django y la base se están hablando | RNF-05 |

**Lo que acepta `GET /restaurantes`.** Todo es opcional y se combina, por ejemplo `/restaurantes?q=pizza&abierto=1&orden=cercania`:

| Dato | Valores |
|---|---|
| `q` | Lo que se busca: nombre, plato o tipo de comida |
| `categoria` | El `id` de una categoría |
| `abierto`, `delivery` | `1` para activarlo |
| `distancia` | Kilómetros como máximo, por ejemplo `2` |
| `precio` | `hasta-10`, `10-a-15` o `mas-de-15`, según el precio promedio del menú |
| `orden` | `valoracion` (si falta, es esta) o `cercania` |
| `lat` y `lng` | Dónde está la persona. Si faltan, se mide desde la Plaza Bolívar |

`lat` y `lng` también sirven en el Top y en el perfil.

**Si algo sale mal**, la respuesta trae un código: `400` si un dato no vale, con el nombre del dato, y `404` si el local no existe o no está activo (RN-06).

**Quién puede usarla desde otra página:** solo la app en Netlify y sus vistas previas. A ese permiso se le llama **CORS** ([ficha 0004](../docs/decisiones/0004-api-de-restaurantes-y-cors.md)).

## Reglas para todo el backend

- **RNF-06 · Seguridad:** HTTPS, contraseñas guardadas como *hash* (una huella que no se puede devolver a la contraseña original) y permisos según el rol.
- **RNF-08 · Validez de los datos:** se rechazan datos inválidos, como 6 estrellas o un precio negativo.
- **RNF-10 · Mantenibilidad:** código organizado por capas y módulos.

## Cómo está hecho cada módulo

Un **modelo** es una clase de Python que describe una tabla. Django lo convierte en una **migración**, que es la receta paso a paso para crear o cambiar esa tabla en PostgreSQL. Nadie escribe las tablas a mano.

| Archivo o carpeta | Para qué sirve |
|---|---|
| `config/` | La configuración de Django. Lee las claves de las variables de entorno |
| `<módulo>/models.py` | Las tablas del módulo y sus reglas |
| `<módulo>/migrations/` | Las migraciones, en orden |
| `<módulo>/urls.py` | Las direcciones de la API que atiende el módulo |
| `<módulo>/vistas.py` | Lo que se hace con cada pedido |
| `<módulo>/serializadores.py` | Los traductores: revisan lo que llega y convierten los datos en JSON |
| `<módulo>/tests.py` y `test_api.py` | Las pruebas de los datos y las de la API |
| `administracion/demo/` | Los datos de la demo |
| `Dockerfile` | La receta para empacar el backend con sus librerías geográficas |
| `arrancar.sh` | Lo que hace el servidor al encenderse |

## Cómo se publica

**Dirección:** <https://sabor-express-api-gg2f.onrender.com>. Render publica solo cada cambio de `backend/` que se une a `main`.

**Docker** empaca el programa con todo lo que necesita, como una vianda que llega completa y se abre igual en cualquier mesa. Render sigue la receta del `Dockerfile` y enciende el resultado con `arrancar.sh`, que hace tres cosas:

1. Crea o actualiza las tablas que falten.
2. Carga la demo, solo si la base está vacía.
3. Enciende **Gunicorn**, el programa que recibe las visitas y se las pasa a Django.

El plan gratis de Render no trae consola. Por eso las tablas se preparan al encender.

| Campo en Render | Valor | Por qué |
|---|---|---|
| Language | Docker | Python solo no trae las librerías geográficas |
| Branch | `main` | Se publica lo que ya se revisó y se unió |
| Region | Virginia (US East) | Cerca de la base de datos |
| Root Directory | `backend` | Los cambios fuera de esta carpeta no publican de nuevo |
| Compute | Free | Es gratis. Se duerme a los 15 minutos sin visitas |
| Health Check Path | Vacío | Si apuntara a la base, una falla de Supabase haría que Render reiniciara el servidor una y otra vez |
| Variables | `DATABASE_URL` y `DJANGO_SECRET_KEY` | Están explicadas en [.env.example](../.env.example) |

**La conexión con Supabase** usa el *Session pooler*: un recepcionista que recibe a todos y reparte las conexiones con la base. Hace falta porque la conexión directa usa IPv6, una forma nueva de numerar las direcciones de internet que Render no tiene. En la nube, Django exige que esa conexión vaya cifrada.

**La dirección de prueba** es `/salud`. Consulta la base de verdad y responde así:

```json
{"django": "funciona", "base_de_datos": "conectada", "postgis": "3.3.7", "restaurantes_activos": 8}
```

Si la base no responde, dice `"sin conexión"` con el código 503 y el detalle queda en los Logs de Render, no a la vista de todos.

## Comandos

No hace falta ejecutarlos para revisar un pull request: Claude los corre en la nube y pega el resultado. Necesitan Python 3.13, PostgreSQL con PostGIS, las librerías geográficas de GeoDjango (GDAL 3.9 o superior, GEOS y PROJ) y las variables `DATABASE_URL` y `DJANGO_SECRET_KEY`.

```bash
pip install -r requirements-dev.txt
python manage.py migrate        # crea las tablas
python manage.py cargar_demo    # llena una base vacía con la demo
python manage.py test           # pruebas, en una base aparte que se borra al terminar
ruff check . && ruff format --check .
```
