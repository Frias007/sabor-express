# recetas · Recetas e ingredientes

Aquí están las recetas para cocinar en casa y la búsqueda por los ingredientes que la persona tiene (RF-15 a RF-18). No son las recetas de los restaurantes. Las direcciones están en el [README del backend](../README.md#la-ventanilla-la-api-rest).

## Requisitos que cubre

| Código | Qué permite | Prioridad |
|---|---|---|
| RF-15 | Buscar recetas por nombre y categoría, primero las mejor valoradas | Must |
| RF-16 | Buscar por ingredientes: con 2 faltantes o menos, primero las completas, y decir qué falta | Must |
| RF-17 | Crear, publicar, guardar, valorar y comentar recetas | Should |
| RF-18 | Crear una versión propia de otra receta, sin tocar la original | Could |

## Cómo decide

- **Buscar por nombre (`busqueda.py`):** igual que en los restaurantes, no importan los acentos, las mayúsculas ni la «s» final. Si dos recetas empatan en nota, va primero la que tiene más opiniones.
- **Buscar por ingredientes:** primero las que tienen menos faltantes. Si empatan, la que usa más de lo que la persona marcó, y después la mejor valorada.
- **Publicar (`publicar.py`):** se guarda la receta con todas sus filas, o nada. «Huevos» y «huevo» son el mismo ingrediente; uno nuevo se agrega a la lista.
- **La nota:** se recalcula cada vez que alguien valora y se guarda en `receta.valoracion`.
- **«Típica»** solo la marca el administrador (RF-24).

## Reglas y figuras

- **RN-05:** al crear una versión, la receta original nunca cambia. La nueva es una copia que recuerda de cuál viene.
- **RN-07:** se muestran recetas con 2 ingredientes faltantes o menos, sin contar sal, agua ni aceite.
- **Clases:** Figura 13.
- **Tablas (Figura 24):** `receta`, `ingrediente`, `receta_ingrediente`, `receta_categoria`, `categoria_receta`, `valoracion_receta` y `receta_guardada`.
- **Actividad y secuencia:** Figuras 9, 10 y 17.
