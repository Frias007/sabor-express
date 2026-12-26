# 0003 · Los datos que faltaban y cómo quedó el modelo

- **Fecha:** 26 de diciembre de 2026. Reúne lo que Jhonny decidió el 25 de diciembre.
- **Estado:** aceptada al unir el pull request del Hilo 4 (modelos y tablas).
- **Figuras:** cambian la 5, la 11 y la 22. La 23 y la 24 quedan iguales. Todas están en [docs/diagramas](../diagramas/README.md).

## Contexto: qué necesitamos

La ERS pide mostrar el teléfono, las fotos, el horario y los precios en bolívares, y permite reclamar un local. La Figura 22 no tenía dónde guardar casi nada de eso: el horario era un texto, y con un texto como «lunes a viernes de 6 a 2» la app no puede calcular si un local está abierto.

## Decisión: qué se agrega

| Dato | Dónde se guarda | Requisito |
|---|---|---|
| Teléfono público del local | Campo `telefono` en `restaurante` | RF-05, RF-20 |
| Fotos | Tabla `foto_restaurante`: restaurante, url de Cloudinary, orden | RF-05, RF-20 |
| Horario | Tabla `horario_restaurante`: restaurante, día, abre, cierra. Reemplaza al campo `horario` | RF-02, RF-05, RF-20 |
| Tasa del día | Tabla `tasa_cambio`: fecha, valor en Bs, registrada por | RF-06, RF-24 |
| Reclamos de locales | Tabla `reclamo_restaurante`: restaurante, usuario, mensaje, estado, fecha, revisado por | RF-19, RF-22 |

Con las 18 tablas de la Entrega 2, son **22 tablas**.

- **Horario:** cada fila es un turno. Si `cierra` es menor que `abre`, el local cierra al día siguiente: 18:00 a 02:00 termina de madrugada. Un día con dos turnos tiene dos filas, y un día sin filas está cerrado.
- **Tasa:** la registra el administrador dentro de «Gestionar contenido» (Figura 5). Esa parte tiene prioridad Must, porque RF-06 es Must.
- **Reclamo:** quien reclama un local publicado **no puede editarlo** hasta que el administrador apruebe. El permiso lo da `restaurante.dueno_id`, y reclamar no toca ese campo.

## Las reglas también viven en la base

Las revisiones de Django son el primer filtro. Además, PostgreSQL rechaza por su cuenta los datos imposibles, como una despensa que no acepta un frasco sin etiqueta (RNF-08):

- estrellas fuera de 1 a 5, precios negativos, tasas en cero o cantidades en cero;
- roles, estados o días que no existen;
- dos reseñas de la misma persona al mismo local, o dos valoraciones a la misma receta;
- dos tasas con la misma fecha, y dos reclamos o reportes iguales sin revisar;
- un reclamo decidido sin decir quién lo revisó.

## Por qué y qué descartamos

| Opción | Por qué sí o por qué no |
|---|---|
| **Una tabla para el horario** (elegida) | Se puede preguntar «¿quién está abierto ahora?» y comprobarlo con pruebas |
| El horario como texto | Fácil de escribir, imposible de calcular |
| **Una tabla para las fotos** (elegida) | Un local tiene varias fotos y un orden. En la base solo va el enlace; la foto pesa y vive en Cloudinary |
| **Guardar cada tasa con su fecha** (elegida) | Queda el historial y se sabe quién la registró. Con un solo valor que se reemplaza, eso se pierde |
| **Reclamo en su propia tabla** (elegida) | El local sigue visible mientras se revisa. Si el reclamo cambiara el estado del local, cualquiera podría esconder el de otro |

## La fase futura: por qué no hay tablas de pedidos

La ERS dice que la base de datos «ya contempla» el carrito, los pedidos, el delivery y los pagos. Eso significa que el modelo **está preparado para recibirlos**, no que las tablas existan. Crear tablas que nadie usa confunde y obliga a mantenerlas.

El [diagrama de la extensión futura](../diagramas/extension-futura.png) muestra cómo entrarían: `pedido`, `detalle_pedido` y `pago` se conectan a `usuario`, `restaurante` y `producto`, sin cambiar ninguna tabla actual ni la arquitectura (RNF-11). Está marcado «Fase futura: no se programa».

## Detalles que el jurado podría notar

- **Un restaurante puede no tener dueño.** La figura original decía «exactamente uno», pero los locales reales de la demo todavía no los reclama nadie. Las Figuras 11 y 22 ahora dicen «cero o uno».
- **`serial`:** Django crea esos números con la forma moderna de PostgreSQL (`identity`). Hace lo mismo: el id aumenta solo.
- **`timestamp`:** se guarda con zona horaria, para que la hora de Barinas sea correcta aunque el servidor esté en Virginia.
- **`clave`:** guarda un *hash*, una huella que no se puede devolver a la contraseña original (RNF-06).
- **Claves de dos columnas:** en `favorito` y las demás tablas intermedias, la clave es la pareja, como en las figuras. Así la misma pareja no se repite.
- **Tablas de apoyo:** al mirar la base aparecen además `django_…`, `auth_…` y `spatial_ref_sys`. Son herramientas de Django y de PostGIS, no datos de Sabor Express.

## Consecuencias

**Lo bueno**

- El diagrama y la base no se separan: una prueba automática los compara.
- La Fase 3 encuentra las reglas de los datos ya puestas.

**Lo que hay que cuidar**

- La tasa y los tres locales de ejemplo son inventados. La base no guarda cuáles son de ejemplo, así que se quitan antes de la publicación final.
- La pantalla de reclamar todavía no pide el mensaje. Se agrega al conectarla con la API.
- Cambiar una tabla obliga a cambiar el modelo, crear su migración y actualizar la figura, todo en el mismo pull request.
