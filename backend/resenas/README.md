# resenas · Reseñas y moderación

Aquí está la consulta de las reseñas de un local (RF-07) y la fórmula de la nota (`valoracion.py`). Faltan las visitas, dejar una reseña, reportarla y la respuesta del dueño. La carpeta se llama `resenas`, sin ñ, porque así los nombres del código funcionan igual en cualquier sistema.

## Requisitos que cubre

| Código | Qué permite | Prioridad |
|---|---|---|
| RF-07 | Ver la valoración del restaurante y sus reseñas | Must |
| RF-11 | Confirmar la visita a un restaurante, con la sesión iniciada | Should |
| RF-12 | Valorar de 1 a 5 estrellas con comentario y sello de «Visita verificada» | Must |
| RF-13 | Reportar comentarios falsos u ofensivos | Should |
| RF-21 | Responder reseñas, una respuesta por reseña, sin poder borrarlas | Should |

También participa en **RF-23** (moderar): este módulo guarda los reportes y el estado de cada reseña; la revisión la hace el administrador desde [administracion](../administracion/README.md).

## Reglas y figuras

- **RN-01:** confirmar una visita requiere cuenta y sesión iniciada.
- **RN-02:** una reseña es «verificada» solo si esa persona confirmó una visita a ese restaurante.
- **RN-03:** el dueño puede responder las reseñas, pero nunca borrarlas.
- **RN-04:** una reseña oculta deja de contar para la valoración.
- **Estados (Figura 16):** PUBLICADA, REPORTADA, EN_REVISION y OCULTA.
- **Clases:** Figura 12.
- **Tablas (Figura 23):** `visita`, `resena`, `respuesta` y `reporte`.
- **Casos de uso y actividad:** Figuras 3, 4 y 8.
