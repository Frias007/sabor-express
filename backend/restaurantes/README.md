# restaurantes · Restaurantes y menú

Aquí está la búsqueda de restaurantes, su perfil y su menú con precios (RF-01 a RF-06), y lo que el dueño hace con su local (RF-19 y RF-20). Las direcciones están en el [README del backend](../README.md#la-ventanilla-la-api-rest).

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

## Cómo decide

- **Buscar (`busqueda.py`):** no importan los acentos, las mayúsculas ni la «s» final. Cada palabra escrita debe comenzar alguna palabra del plato, o del nombre y el tipo de comida juntos. Un plato no disponible no cuenta.
- **Ordenar:** primero la mejor nota, con un decimal, que es la que se ve en pantalla. Si empatan, va primero el más cercano. Un local sin reseñas se ordena como si tuviera 4,0, pero su nota se responde vacía y no entra al Top.
- **Abierto o cerrado (`horario.py`):** la semana se ve como un reloj de 10.080 minutos. Así, un turno que cruza la medianoche no necesita un caso especial. También dice a qué hora cierra o vuelve a abrir.
- **Horario del dueño:** se guarda la semana completa y se rechazan los turnos que se cruzan, también entre el domingo y el lunes.
- **El dueño (`duenos.py`):** antes de cada cambio se comprueba que el local sea suyo. El nombre ya aprobado no cambia, para que nadie apruebe un local y termine viendo otro.
- **Fotos (`fotos.py`):** Django revisa la foto, la guarda en Cloudinary y anota su enlace. Hasta 10 por local y 5 MB cada una ([ficha 0007](../../docs/decisiones/0007-api-de-gestion-y-fotos.md)).
- **Precio en Bs:** precio en $ por la última tasa guardada, redondeado al céntimo.
- **La tasa (`tasa.py`):** la primera visita del día que necesita precios la trae del BCV. Nadie espera más de dos segundos: si no llega, sirve la última ([ficha 0014](../../docs/decisiones/0014-tasa-del-dia-automatica.md)).

Para RF-02 y RF-03, la distancia la calcula [ubicacion](../ubicacion/README.md) y las estrellas vienen de [resenas](../resenas/README.md).

## Reglas y figuras

- **RN-06:** un restaurante nuevo queda Pendiente, y no se ve, hasta que el administrador lo aprueba.
- **Estados (Figura 15):** PENDIENTE, ACTIVO (abierto o cerrado), RECHAZADO y SUSPENDIDO.
- **Clases:** Figura 11.
- **Tablas ([Figura 22](../../docs/diagramas/README.md#figura-22)):** `restaurante`, `producto`, `categoria`, `restaurante_categoria`, `foto_restaurante`, `horario_restaurante`, `reclamo_restaurante` y `tasa_cambio`.
- **Operaciones de la Figura 11:** `calcular_valoracion()` y `precio_bs(tasa)` están en `models.py`. `distanciaA(p)` la hace PostGIS en la consulta `con_resumen(punto)`, para medir todos los locales de una vez.
- **Casos de uso y actividad:** Figuras 2, 4 y 7.
