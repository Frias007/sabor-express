# restaurantes · Restaurantes y menú

Aquí irá la búsqueda de restaurantes, su perfil, su menú con precios y lo que el dueño puede actualizar de su local.

## Requisitos que cubre

| Código | Qué permite | Prioridad |
|---|---|---|
| RF-01 | Buscar restaurantes por texto: nombre, plato o tipo de comida | Must |
| RF-02 | Filtrar por categoría, abierto ahora, distancia, rango de precio y delivery | Should |
| RF-03 | Ordenar por valoración ponderada (promedio bayesiano) y distancia | Must |
| RF-04 | Ver los resultados en lista o cuadrícula, y el Top de lugares | Should |
| RF-05 | Ver el perfil: fotos, descripción, dirección, horario, teléfono y si está abierto | Must |
| RF-06 | Ver el menú con precios en $ y Bs | Must |
| RF-19 | Registrar o reclamar un restaurante, que queda Pendiente | Must |
| RF-20 | Actualizar fotos, horario, dirección, menú y precios | Must |

El **promedio bayesiano** es un promedio que toma en cuenta cuántas opiniones hay: una sola reseña de 5 estrellas no supera a 100 reseñas de 4,7.

Para RF-02 y RF-03, la distancia la calcula [ubicacion](../ubicacion/README.md) y las estrellas vienen de [resenas](../resenas/README.md).

## Reglas y figuras

- **RN-06:** un restaurante nuevo queda Pendiente, y no se ve, hasta que el administrador lo aprueba.
- **Estados (Figura 15):** PENDIENTE, ACTIVO (abierto o cerrado), RECHAZADO y SUSPENDIDO.
- **Clases:** Figura 11.
- **Tablas ([Figura 22](../../docs/diagramas/README.md#figura-22)):** `restaurante`, `producto`, `categoria`, `restaurante_categoria`, `foto_restaurante`, `horario_restaurante`, `reclamo_restaurante` y `tasa_cambio`.
- **Abierto o cerrado:** `HorarioRestaurante.incluye(momento)` dice si un turno está en curso, aunque cierre después de medianoche.
- **Casos de uso y actividad:** Figuras 2, 4 y 7.
