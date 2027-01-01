# Diagramas al día

Aquí están las figuras de la Entrega 2 que cambiaron al construir la app, y las que se usan para comprobar la base de datos. Las demás figuras no cambian y siguen en el documento de diagramas.

| Figura | Qué muestra | Qué cambió |
|---|---|---|
| [5 · Administrador](figura-05-administrador.png) | Casos de uso del administrador | Nuevo: «Registrar la tasa del día», dentro de «Gestionar contenido» |
| [11 · Clases: usuarios y restaurantes](figura-11-clases-restaurantes.png) | Clases, atributos y métodos | `telefono` y cuatro clases nuevas: `HorarioRestaurante`, `FotoRestaurante`, `ReclamoRestaurante` y `TasaCambio`. Un restaurante puede no tener dueño todavía (`0..1`). Desde el 1 de enero de 2027, `TasaCambio` dice su `origen`, y una tasa automática no la registra nadie (`0..1`) |
| [19 · Componentes](figura-19-componentes.png) | Las piezas de la app, en sus tres capas | Nuevo, desde el 1 de enero de 2027: DolarApi, el servicio externo que da la tasa oficial del BCV |
| [21 · Despliegue](figura-21-despliegue.png) | En qué servidores vive cada parte | Lo mismo que la 19: Render le consulta la tasa a DolarApi |
| [22 · Tablas: usuarios y restaurantes](figura-22-er-restaurantes.png) | Entidad-relación | Lo mismo que la 11, en tablas |
| [23 · Tablas: visitas y reseñas](figura-23-er-resenas.png) | Entidad-relación | Nada. Está aquí para la comprobación automática |
| [24 · Tablas: recetas](figura-24-er-recetas.png) | Entidad-relación | Nada. Está aquí para la comprobación automática |
| [Extensión futura](extension-futura.png) | Cómo se agregarían pedidos y pagos | **Fase futura: no se programa.** Es un boceto |

El porqué de cada cambio está en la [ficha 0003](../decisiones/0003-modelo-de-datos.md), y el de la tasa, en la [ficha 0014](../decisiones/0014-tasa-del-dia-automatica.md).

## Figura 5

![Casos de uso del administrador](figura-05-administrador.png)

## Figura 11

![Clases de usuarios y restaurantes](figura-11-clases-restaurantes.png)

## Figura 19

![Componentes de la app y servicios externos](figura-19-componentes.png)

Las flechas que bajan salen de la **capa de lógica completa**, no del módulo que les queda encima. La tasa la consulta el módulo «Restaurantes y menú».

## Figura 21

![Servidores donde vive cada parte](figura-21-despliegue.png)

Solo Render habla con DolarApi. El teléfono nunca lo hace: recibe la tasa de Django, junto con el menú.

## Figura 22

![Tablas de usuarios y restaurantes](figura-22-er-restaurantes.png)

**Cómo leer las líneas (pata de gallo):** dos rayas significan «uno y solo uno»; un círculo con una raya, «cero o uno»; un círculo con tres puntas, «cero o muchos». Por ejemplo, un restaurante tiene cero o un dueño, y una persona puede tener cero o muchos restaurantes.

## Extensión futura

![Pedidos y pagos, en una fase futura](extension-futura.png)

Las tres tablas grises se conectan a `usuario`, `restaurante` y `producto`, que ya existen y no tendrían que cambiar. Eso es lo que promete RNF-11. Sus columnas son una idea para conversar, no algo decidido.

## El diagrama y la base no se pueden separar

La prueba [`backend/config/test_diagramas.py`](../../backend/config/test_diagramas.py) lee las fuentes de las Figuras 22, 23 y 24 y las compara con lo que PostgreSQL creó: tablas, columnas, tipos, claves y relaciones. Si alguien cambia un modelo y olvida el diagrama, la prueba falla y dice dónde.

## Cómo se vuelven a dibujar

El dibujo sale de un texto que está en `fuentes/`. Se cambia el texto y se genera la imagen otra vez, desde esa carpeta y con la letra Inter instalada:

```bash
dot -Tpng -Gdpi=200 figura-22-er-restaurantes.dot -o ../figura-22-er-restaurantes.png   # Graphviz (también la 19 y la 21)
java -jar plantuml.jar -tpng -o .. figura-11-clases-restaurantes.puml                   # PlantUML
```
