# recetas · Recetas e ingredientes

Aquí irán las recetas para cocinar en casa y la búsqueda por los ingredientes que la persona tiene. No son las recetas de los restaurantes.

## Requisitos que cubre

| Código | Qué permite | Prioridad |
|---|---|---|
| RF-15 | Buscar recetas por nombre y categoría, primero las mejor valoradas | Must |
| RF-16 | Buscar por ingredientes: con 2 faltantes o menos, primero las completas, y decir qué falta | Must |
| RF-17 | Crear, publicar, guardar, valorar y comentar recetas | Should |
| RF-18 | Crear una versión propia de otra receta, sin tocar la original | Could |

## Reglas y figuras

- **RN-05:** al crear una versión, la receta original nunca cambia. La nueva es una copia que recuerda de cuál viene.
- **RN-07:** se muestran recetas con 2 ingredientes faltantes o menos, sin contar sal, agua ni aceite.
- **Clases:** Figura 13.
- **Tablas (Figura 24):** `receta`, `ingrediente`, `receta_ingrediente`, `receta_categoria`, `categoria_receta`, `valoracion_receta` y `receta_guardada`.
- **Actividad y secuencia:** Figuras 9, 10 y 17.
