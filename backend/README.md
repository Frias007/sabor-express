# Backend · capa de lógica

Es la cocina de Sabor Express. Recibe los pedidos que llegan por la ventanilla (la API REST), aplica las reglas de negocio y busca o guarda los datos en la despensa (PostgreSQL).

**Estado:** solo la estructura. El código empieza en la Fase 2 (base de datos y modelos) y sigue en la Fase 3 (API REST).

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

## Reglas para todo el backend

- **RNF-06 · Seguridad:** HTTPS, contraseñas guardadas como *hash* (una huella que no se puede devolver a la contraseña original) y permisos según el rol.
- **RNF-08 · Validez de los datos:** se rechazan datos inválidos, como 6 estrellas o un precio negativo.
- **RNF-10 · Mantenibilidad:** código organizado por capas y módulos.
