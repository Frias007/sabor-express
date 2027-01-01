# ubicacion · Ubicación (GeoDjango)

Aquí está el punto desde donde se mide la distancia hasta cada restaurante. Usa **GeoDjango**, la parte de Django que entiende de coordenadas, y **PostGIS**, la extensión que le enseña a PostgreSQL a medir distancias.

## Requisitos que cubre

| Código | Qué permite | Prioridad |
|---|---|---|
| RF-08 | Calcular y mostrar la distancia en kilómetros hasta el restaurante | Must |
| RF-09 | Con «Ir», elegir carro, moto o a pie y abrir la ruta en Google Maps | Must |

También ayuda a [restaurantes](../restaurantes/README.md) a filtrar (RF-02) y ordenar (RF-03) por distancia.

## Cómo funciona

- **Desde dónde se mide:** desde `lat` y `lng`, si la persona dio permiso. Si no, desde la Plaza Bolívar de Barinas (`punto.py`).
- **Quién mide:** PostGIS, en línea recta sobre la Tierra. Lo pide `con_resumen(punto)`, en [restaurantes](../restaurantes/README.md).
- **La ruta:** la API entrega las coordenadas del local y React arma el enlace de Google Maps, como en la Figura 18. Así la ubicación de la persona no se le pasa a Google.

## Reglas y figuras

- **RNF-07:** la ubicación se usa solo con permiso de la persona. Django la recibe únicamente para calcular distancias y no la guarda. Para el saludo, la app averigua el estado en el mismo teléfono ([ficha 0015](../../docs/decisiones/0015-ubicacion-y-saludo-del-visitante.md)).
- **Tablas:** no tiene tablas propias. Usa el campo `ubicacion` de la tabla `restaurante` (Figura 22).
- **Actividad y secuencia:** Figuras 7 y 18.
