# ubicacion · Ubicación (GeoDjango)

Aquí irá lo que tiene que ver con el mapa: calcular a cuántos kilómetros queda un restaurante y preparar el enlace de la ruta. Usa **GeoDjango**, la parte de Django que entiende de coordenadas, y **PostGIS**, la extensión que le enseña a PostgreSQL a medir distancias.

## Requisitos que cubre

| Código | Qué permite | Prioridad |
|---|---|---|
| RF-08 | Calcular y mostrar la distancia en kilómetros hasta el restaurante | Must |
| RF-09 | Con «Ir», elegir carro, moto o a pie y abrir la ruta en Google Maps | Must |

También ayuda a [restaurantes](../restaurantes/README.md) a filtrar (RF-02) y ordenar (RF-03) por distancia.

## Reglas y figuras

- **RNF-07:** la ubicación se usa solo con permiso de la persona y solo para calcular distancias.
- **Tablas:** no tiene tablas propias. Usa el campo `ubicacion` de la tabla `restaurante` (Figura 22).
- **Actividad y secuencia:** Figuras 7 y 18.
