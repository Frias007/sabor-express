# Backend · capa de lógica

Es la cocina de Sabor Express. Recibe los pedidos que llegan por la ventanilla (la API REST), aplica las reglas de negocio y busca o guarda los datos en la despensa (PostgreSQL).

**Estado:** publicado en Render y conectado a Supabase, con las 22 tablas y los datos de la demo. La API REST responde los 25 requisitos funcionales y las 16 pantallas ya trabajan con ella.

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

Cada dirección es un pedido que React puede hacer. Todas empiezan por `https://sabor-express-api-gg2f.onrender.com` y responden en **JSON**, un texto ordenado en pares de nombre y valor.

### Consultas públicas

No piden cuenta y se pueden abrir en el navegador.

| Pedido | Qué responde | Requisitos |
|---|---|---|
| `GET /restaurantes` | Los restaurantes que cumplen la búsqueda, ordenados | RF-01 a RF-04, RF-08 |
| `GET /restaurantes/top` | Los mejor valorados. `cantidad` va de 1 a 20; si falta, son 5 | RF-04 |
| `GET /restaurantes/{id}` | El perfil, el menú en $ y Bs, la distancia y las coordenadas para la ruta | RF-05, RF-06, RF-08, RF-09 |
| `GET /restaurantes/{id}/resenas` | Sus reseñas, de la más nueva a la más vieja | RF-07 |
| `GET /categorias` | Los tipos de comida y cuántos locales visibles tiene cada uno (`locales`) | RF-02 |
| `GET /tasa` | Cuántos bolívares vale un dólar, de qué día es la tasa y su `origen`: `BCV` o `MANUAL`. La primera visita del día la trae del BCV ([ficha 0014](../docs/decisiones/0014-tasa-del-dia-automatica.md)) | RF-06 |
| `GET /restaurantes/sin-dueno` | Los publicados que su dueño todavía puede reclamar | RF-19 |
| `GET /regiones` | Los estados con su saludo: para registrarse y para saludar a quien no tiene cuenta | RF-10, RF-25 |
| `GET /saludo` | El saludo de quien pregunta: el de su región o, sin cuenta, el de Barinas. La usan las versiones anteriores de la app | RF-25 |
| `GET /recetas` | Recetas por nombre (`q`) y categoría (`categoria`), primero las mejor valoradas | RF-15 |
| `GET /recetas/por-ingredientes?tengo=4,7` | Qué se puede cocinar y qué falta. `tengo` lleva los `id` de lo que hay en casa | RF-16, RN-07 |
| `GET /recetas/{id}` | Ingredientes, preparación, opiniones, de cuál viene y sus versiones | RF-15, RF-18 |
| `GET /recetas/categorias` y `GET /ingredientes` | Las listas para filtrar y para marcar | RF-15, RF-16 |
| `GET /salud` | Si Django y la base se están hablando, y si está puesta la clave de las fotos | RNF-05 |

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

### La cuenta y la sesión

Al registrarse o iniciar sesión, la API entrega un **token**: una ficha de guardarropa que la app muestra en cada pedido, así: `Authorization: Token 9f2c…`. El porqué está en la [ficha 0005](../docs/decisiones/0005-sesion-con-token.md).

| Pedido | Qué hace | Requisitos |
|---|---|---|
| `POST /cuentas` | Registrarse con `nombre`, `correo`, `clave` y `region_id`. Responde el token y la persona | RF-10 |
| `POST /sesion` | Iniciar sesión con `correo` y `clave`. Al fallar 5 veces, hay que esperar 15 minutos | RF-10 |
| `GET /sesion` | Quién tiene la sesión iniciada | RF-10 |
| `DELETE /sesion` | Cerrar sesión: el token se borra | RF-10 |

### Lo que pide la sesión iniciada

| Pedido | Qué hace | Requisitos |
|---|---|---|
| `POST /visitas` | Confirmar la visita a `restaurante_id`. Dos veces el mismo día es una sola | RF-11, RN-01 |
| `POST /restaurantes/{id}/resenas` | Dejar una reseña: `estrellas` y `comentario`. Django decide si lleva el sello. El dueño no puede en su propio local ([ficha 0006](../docs/decisiones/0006-un-dueno-no-resena-su-local.md)) | RF-12, RN-02 |
| `POST /resenas/{id}/reportes` | Reportarla: `motivo` (`falsa` u `ofensiva`) y `detalle`, si quiere | RF-13 |
| `GET /favoritos` | Mis restaurantes guardados. Acepta `lat` y `lng` | RF-14 |
| `PUT` o `DELETE /favoritos/{id}` | Guardar o quitar un restaurante | RF-14 |
| `POST /recetas` | Publicar una receta. Con `receta_origen_id`, es mi versión de esa | RF-17, RF-18, RN-05 |
| `POST /recetas/{id}/valoraciones` | Valorarla: `estrellas` y `comentario`, si quiere | RF-17 |
| `GET /recetas/mias` y `GET /recetas/guardadas` | Las que publiqué y las que guardé | RF-17 |
| `PUT` o `DELETE /recetas/guardadas/{id}` | Guardar o quitar una receta | RF-17 |

Con la sesión iniciada, algunas consultas públicas traen datos propios: el perfil dice si es favorito, la última visita y mi reseña; cada reseña dice si es mía o ya la reporté; y cada receta, si es mía o la guardé.

### El panel del dueño

Cada pedido comprueba que el local sea de quien lo pide ([ficha 0007](../docs/decisiones/0007-api-de-gestion-y-fotos.md)). Registrar y reclamar puede hacerlo cualquier cuenta, menos la de administrador, y desde ese momento la cuenta es de DUEÑO.

| Pedido | Qué hace | Requisitos |
|---|---|---|
| `POST /restaurantes` | Registrar un local: `nombre`, `descripcion`, `direccion`, `ubicacion` (`lat` y `lng`), `telefono`, `categorias` (sus `id`) y `ofrece_delivery`. Queda Pendiente | RF-19, RN-06 |
| `POST /restaurantes/{id}/reclamos` | Reclamar uno publicado, con un `mensaje`. No cambia nada hasta que lo aprueben | RF-19 |
| `GET /restaurantes/mios` | Mis `locales`, en cualquier estado, y mis `reclamos` sin aprobar | RF-19 |
| `PUT /restaurantes/{id}` | Actualizar los datos. El nombre ya aprobado no cambia. Si estaba Rechazado, vuelve a Pendiente | RF-20 |
| `PUT /restaurantes/{id}/horario` | La semana completa: `horarios`, cada uno con `dia` (0 es lunes), `abre` y `cierra` | RF-20 |
| `POST /restaurantes/{id}/productos` | Agregar un plato: `nombre`, `precio_usd` y `disponible` | RF-20 |
| `PUT` o `DELETE /restaurantes/{id}/productos/{plato}` | Cambiarlo o quitarlo | RF-20 |
| `POST /restaurantes/{id}/fotos` | Subir una `foto`. Es el único pedido que no va en JSON, sino como formulario con archivo | RF-20 |
| `PUT /restaurantes/{id}/fotos` | Ordenarlas: `fotos` lleva todos los `id`. La primera es la principal | RF-20 |
| `DELETE /restaurantes/{id}/fotos/{foto}` | Quitar una | RF-20 |
| `POST /resenas/{id}/respuesta` | Responder una reseña con un `texto`, una sola vez | RF-21, RN-03 |

### El panel del administrador

Todas piden el rol ADMINISTRADOR (RNF-06).

| Pedido | Qué hace | Requisitos |
|---|---|---|
| `GET /administracion/restaurantes` | Todos los `restaurantes`, en cualquier estado, y los `reclamos` por revisar | RF-22 |
| `PUT /administracion/restaurantes/{id}/estado` | `estado`: `ACTIVO`, `RECHAZADO` o `SUSPENDIDO`, según la Figura 15 | RF-22, RN-06 |
| `PUT /administracion/reclamos/{id}/estado` | `estado`: `APROBADO` o `RECHAZADO`. Al aprobarlo, el local cambia de dueño | RF-19, RF-22 |
| `GET /administracion/resenas` | Las reportadas y las que están en revisión, con sus reportes | RF-23 |
| `PUT /administracion/resenas/{id}/estado` | `estado`: `EN_REVISION` y después `PUBLICADA` u `OCULTA`, según la Figura 16 | RF-23, RN-04 |
| `GET` o `POST /administracion/tasas` | El historial, o registrar la de hoy a mano con `valor_bs`. Reemplaza a la automática de ese día, y repetirla la corrige | RF-24, RF-06 |
| `GET /administracion/categorias` | Las dos listas, con cuántos usan cada categoría | RF-24 |
| `POST /administracion/categorias/{lista}` | Agregar una. La lista es `restaurantes` o `recetas` | RF-24 |
| `PUT` o `DELETE /administracion/categorias/{lista}/{id}` | Cambiarle el nombre o quitarla, si nadie la usa | RF-24 |
| `GET /administracion/recetas` y `PUT /administracion/recetas/{id}` | Ver todas y marcar las típicas con `es_tipica` | RF-24 |
| `POST /administracion/regiones` y `PUT /administracion/regiones/{id}` | Agregar un `estado` con su `saludo`, o cambiarlos | RF-24, RF-25 |

**Los verbos:** `GET` consulta, `POST` crea, `PUT` deja algo guardado y `DELETE` lo quita. Repetir un `PUT` o un `DELETE` no cambia nada más.

### Si algo sale mal

| Código | Qué pasó |
|---|---|
| `400` | Un dato no vale. La respuesta trae el nombre del dato y qué corregir (RNF-08) |
| `401` | Falta iniciar sesión, o el token ya se borró |
| `403` | Esa persona no puede hacerlo, como cambiar el local de otro |
| `404` | No existe, o el local no está activo (RN-06) |
| `409` | Ya estaba hecho, como una segunda reseña al mismo local, o ese cambio de estado no es posible |
| `429` | Demasiados intentos de iniciar sesión |
| `503` | Falla un servicio de afuera, como el de las fotos |

**Quién puede usarla desde otra página:** solo la app en Netlify y sus vistas previas. A ese permiso se le llama **CORS** ([ficha 0004](../docs/decisiones/0004-api-de-restaurantes-y-cors.md)).

## Reglas para todo el backend

- **RNF-06 · Seguridad:** HTTPS, contraseñas guardadas como *hash* (una huella que no se puede devolver a la contraseña original) y permisos según el rol.
- **RNF-08 · Validez de los datos:** se rechazan datos inválidos, como 6 estrellas o un precio negativo.
- **RNF-10 · Mantenibilidad:** código organizado por capas y módulos.

## Cómo está hecho cada módulo

Un **modelo** es una clase de Python que describe una tabla. Django lo convierte en una **migración**, que es la receta paso a paso para crear o cambiar esa tabla en PostgreSQL. Nadie escribe las tablas a mano.

| Archivo o carpeta | Para qué sirve |
|---|---|
| `config/` | La configuración de Django y lo que comparten los módulos: cómo se lee un pedido (`pedidos.py`) y cómo se responde un error (`errores.py`) |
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
| Variables | `DATABASE_URL`, `DJANGO_SECRET_KEY` y `CLOUDINARY_URL` | Están explicadas en [.env.example](../.env.example) |

**La conexión con Supabase** usa el *Session pooler*: un recepcionista que recibe a todos y reparte las conexiones con la base. Hace falta porque la conexión directa usa IPv6, una forma nueva de numerar las direcciones de internet que Render no tiene. En la nube, Django exige que esa conexión vaya cifrada.

**La dirección de prueba** es `/salud`. Consulta la base de verdad y responde así:

```json
{"django": "funciona", "base_de_datos": "conectada", "postgis": "3.3.7", "restaurantes_activos": 8, "fotos": "clave lista"}
```

Si en `fotos` dice que falta `CLOUDINARY_URL`, todo lo demás funciona, pero nadie puede subir fotos.

Si la base no responde, dice `"sin conexión"` con el código 503 y el detalle queda en los Logs de Render, no a la vista de todos.

## La cuenta de administrador

La ERS dice que ese rol lo asigna el equipo. Por eso no hay ninguna dirección de la API que lo dé: así nadie puede dárselo solo. La persona se registra en la app y después, en Supabase, se abre **SQL Editor** y se ejecuta esto con su correo:

```sql
UPDATE usuario SET rol = 'ADMINISTRADOR' WHERE correo = 'correo@ejemplo.com';
```

Debe ser una cuenta sin locales. Al abrir **Mi cuenta** en la app, aparece el panel del administrador; no hace falta salir y volver a entrar.

## Comandos

No hace falta ejecutarlos para revisar un pull request: Claude los corre en la nube y pega el resultado. Necesitan Python 3.13, PostgreSQL con PostGIS, las librerías geográficas de GeoDjango (GDAL 3.9 o superior, GEOS y PROJ) y las variables `DATABASE_URL` y `DJANGO_SECRET_KEY`.

```bash
pip install -r requirements-dev.txt
python manage.py migrate        # crea las tablas
python manage.py cargar_demo    # llena una base vacía con la demo
python manage.py test           # pruebas, en una base aparte que se borra al terminar
ruff check . && ruff format --check .
```
