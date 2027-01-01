# administracion · Administración

Aquí está lo que hace el administrador: aprobar restaurantes y moderar comentarios (`vistas.py`), y mantener el contenido de la app (`contenido.py`). Las direcciones están en el [README del backend](../README.md#el-panel-del-administrador).

## Requisitos que cubre

| Código | Qué permite | Prioridad |
|---|---|---|
| RF-22 | Aprobar, rechazar o suspender restaurantes | Must |
| RF-23 | Revisar los reportes y ocultar reseñas falsas u ofensivas | Must |
| RF-24 | Gestionar categorías, recetas típicas y saludos regionales | Should |
| RF-24 | Registrar la tasa del día, que RF-06 necesita | Must |

## Cómo decide

- **Los estados** solo avanzan por las flechas de las Figuras 15 y 16. Lo demás se rechaza.
- **Un reclamo aprobado** entrega el local y rechaza los otros reclamos que esperaban: un local tiene un solo dueño. Queda anotado quién lo revisó.
- **Una categoría en uso** no se quita, y dos no pueden llamarse igual, aunque cambien los acentos o el plural.
- **La tasa** es una por día y llega sola del BCV. Si el administrador registra una, reemplaza a la de ese día ([ficha 0014](../../docs/decisiones/0014-tasa-del-dia-automatica.md)).

## Reglas y figuras

- **RN-04:** una reseña oculta deja de contar para la valoración del restaurante.
- **RN-06:** un restaurante nuevo no se ve hasta que el administrador lo aprueba.
- **RNF-06:** solo entra quien tiene el rol ADMINISTRADOR.
- **Tablas:** no tiene tablas propias. Trabaja sobre las de los otros módulos.
- **Casos de uso y estados:** Figuras 5, 15 y 16.

## Datos de la demo

`python manage.py cargar_demo` llena una base vacía con lo que está en `demo/`. Si la base ya tiene datos, no toca nada.

| Qué | Real o inventado |
|---|---|
| 5 locales, con teléfono público, horario y 50 platos | **Reales**, de diciembre de 2026. Sin reseñas ni dueño: no se inventan opiniones sobre un negocio que existe |
| 3 locales de ejemplo con sus reseñas, y 1 pendiente de aprobar | Inventados |
| 11 recetas: 9 típicas y 2 de la comunidad | Las mismas del prototipo |
| 14 cuentas y las tasas del 23 al 25 de diciembre de 2026 | Inventadas. Las cuentas no tienen contraseña: nadie puede entrar con ellas |

Las fotos de los 5 locales reales están en Cloudinary y son provisionales. Los locales de ejemplo usan dibujos del frontend publicado en Netlify.
