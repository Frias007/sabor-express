# resenas · Reseñas y moderación

Aquí están las visitas, las reseñas, los reportes, la respuesta del dueño (RF-07, RF-11 a RF-13 y RF-21) y la fórmula de la nota (`valoracion.py`). La carpeta se llama `resenas`, sin ñ, porque así los nombres del código funcionan igual en cualquier sistema.

## Requisitos que cubre

| Código | Qué permite | Prioridad |
|---|---|---|
| RF-07 | Ver la valoración del restaurante y sus reseñas | Must |
| RF-11 | Confirmar la visita a un restaurante, con la sesión iniciada | Should |
| RF-12 | Valorar de 1 a 5 estrellas con comentario y sello de «Visita verificada» | Must |
| RF-13 | Reportar comentarios falsos u ofensivos | Should |
| RF-21 | Responder reseñas, una respuesta por reseña, sin poder borrarlas | Should |

También participa en **RF-23** (moderar): este módulo guarda los reportes y el estado de cada reseña; la revisión la hace el administrador desde [administracion](../administracion/README.md).

## Cómo decide

- **El sello «Visita verificada»:** lo pone Django al publicar la reseña, si esa persona ya confirmó una visita a ese local. Lo que envíe la app no cuenta. En la versión 1, la visita la confirma la misma persona: el GPS no la comprueba.
- **La nota:** se calcula en cada consulta, así que una reseña nueva cuenta enseguida.
- **Reportar:** la reseña pasa de PUBLICADA a REPORTADA y sigue a la vista hasta que el administrador la revise. Nadie reporta la suya, ni la misma dos veces mientras se revisa.
- **El dueño no reseña su propio local** ni suma en su nota ([ficha 0006](../../docs/decisiones/0006-un-dueno-no-resena-su-local.md)).
- **Responder:** solo el dueño de ese local, una vez por reseña. No hay ninguna dirección para borrar reseñas (RN-03).
- **Una reseña por persona y local.** Lo asegura PostgreSQL, aunque lleguen dos toques a la vez.

## Reglas y figuras

- **RN-01:** confirmar una visita requiere cuenta y sesión iniciada.
- **RN-02:** una reseña es «verificada» solo si esa persona confirmó una visita a ese restaurante.
- **RN-03:** el dueño puede responder las reseñas, pero nunca borrarlas.
- **RN-04:** una reseña oculta deja de contar para la valoración.
- **Estados (Figura 16):** PUBLICADA, REPORTADA, EN_REVISION y OCULTA.
- **Clases:** Figura 12.
- **Tablas (Figura 23):** `visita`, `resena`, `respuesta` y `reporte`.
- **Casos de uso y actividad:** Figuras 3, 4 y 8.
