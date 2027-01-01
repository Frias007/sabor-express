# 0015 · La ubicación en el Inicio y el saludo de quien no tiene cuenta

- **Fecha:** 1 de enero de 2027. Jhonny lo pidió ese día.
- **Estado:** aceptada al unir el pull request del Hilo 15.
- **Requisitos:** RF-25 (saludar según la región), RF-08 (distancia), RNF-07 (privacidad) y RNF-12 (tono cercano).
- **Figuras:** ninguna cambia, y la base de datos tampoco.

## Contexto: qué necesitamos

Quien no tiene cuenta siempre recibía el saludo de Barinas, aunque fuera de Maracaibo. Y el Inicio no decía que la app puede medir las distancias desde donde está cada quien: había que descubrirlo en otra pantalla.

Las dos cosas se resuelven con la ubicación, pero es un dato delicado. Un buen mesonero no le pregunta la dirección a quien va entrando por la puerta.

## Decisión: la ubicación

1. **No se pide al entrar.** Solo se pide cuando la persona toca «Usar mi ubicación», y no se guarda.
2. **El Inicio la ofrece** con una tarjeta corta: «¿Te mostramos lo que te queda más cerca?». Desaparece cuando ya está activa.
3. **Si ya dio permiso antes, se usa sola.** La app le pregunta al navegador «¿esta persona ya dijo que sí?». Esa consulta no abre ninguna ventana. Si la respuesta es no, o el navegador no sabe, la app espera el toque.
4. **Con la ubicación activa sale «Ver los más cercanos».** La lista del Inicio sigue por valoración, como se aprobó en la [ficha 0011](0011-restaurantes-en-el-inicio.md). El enlace abre Restaurantes ordenado por cercanía, que ya existía. Así la tarjeta cumple lo que promete.

## Decisión: el saludo

Para quien no tiene cuenta, manda lo primero que haya de esta lista:

1. **El estado que eligió** en «¿No eres de Barinas? Elige tu estado». Se guarda en su teléfono, sin cuenta.
2. **El estado donde está,** si tocó «Usar mi ubicación».
3. **Barinas,** donde comienza Sabor Express.

Con cuenta no cambia nada: sale el del estado que eligió al registrarse.

## Cómo sabe la app en qué estado está, sin tocar la base de datos

La app trae un **mapa de los límites de los estados** en un archivo. Cuando la persona comparte su ubicación, su propio teléfono mira en qué estado cae el punto. Funciona como poner el dedo sobre un mapa de papel: nadie más tiene que saber dónde lo pusiste.

- **La cuenta:** se traza una línea desde el punto hacia un lado y se cuentan las veces que cruza el borde de un estado. Si son impares, el punto está adentro.
- **El mapa** es de [Natural Earth](https://www.naturalearthdata.com), de dominio público. Pesa 8 KB comprimido, menos que una foto, y va en un archivo aparte para no demorar la primera pantalla.
- **Se probó** con las capitales de los 23 estados y Caracas, y con pueblos de Barinas cercanos a los límites.

El código está en `frontend/src/lib/estados.js` y `frontend/src/lib/region.js`.

## Por qué, y qué descartamos

| Opción | Por qué sí o por qué no |
|---|---|
| **El mapa dentro de la app** (elegida) | La ubicación no sale del teléfono para calcular el saludo. No cambia la base ni los diagramas ya entregados |
| Guardar los límites en PostGIS | PostGIS sabe hacerlo, pero agrega una columna a `region`, cambia las Figuras 11 y 22 y obliga a enviar la ubicación para algo que el teléfono resuelve solo |
| Un servicio que convierte coordenadas en direcciones | Le entregaría la ubicación de la gente a otra empresa |
| Adivinar por la conexión a internet (la IP) | En Venezuela es imprecisa: mucha gente sale por Caracas. Además, es usar la ubicación sin permiso |
| Pedir la ubicación al abrir la app | La gente dice que no cuando todavía no sabe para qué es, y el navegador recuerda ese no |

## Consecuencias

- **La ubicación ahora tiene dos usos,** no uno: medir distancias y elegir el saludo. El permiso es el mismo, y el segundo uso no sale del teléfono. RNF-07 decía «únicamente para calcular distancias», así que Jhonny aprobó ese mismo día ponerlo al día: ahora dice «únicamente para calcular distancias y elegir el saludo de su estado» ([Cambios en la ERS](../requisitos/README.md)).
- **Solo hay siete saludos.** Quien está en un estado sin saludo, como Carabobo, recibe el de Barinas. Cuando el administrador agregue el estado en su panel (RF-24), empieza a funcionar solo.
- **Cerca de un límite puede equivocarse** por uno o dos kilómetros, porque el mapa está simplificado. El este de Caracas, como Petare, es del estado Miranda. Para eso está «Elige tu estado».
- **En el iPhone,** Safari puede no decir que el permiso ya estaba dado. En ese caso sale la tarjeta y basta un toque.
- `GET /saludo` sigue en la API para las apps que no se han actualizado. El Inicio nuevo usa `GET /regiones`, que ya traía los saludos.
