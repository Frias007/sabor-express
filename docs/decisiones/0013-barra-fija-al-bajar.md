# 0013 · El buscador y los tipos de comida se quedan fijos al bajar

- **Fecha:** 31 de diciembre de 2026. Jhonny lo pidió para Inicio y Restaurantes, y ese mismo día aprobó sumarla en Recetas.
- **Estado:** aceptada al unir el pull request del Hilo 13.
- **Requisitos:** RNF-01 (fácil de usar) y RNF-02 (se adapta a cada pantalla). Mejora el uso de RF-01, RF-02 y RF-15.
- **Figuras:** 20. No cambia: son las mismas pantallas y conexiones.

## Contexto: qué necesitamos

La lista mide varias pantallas de alto. Quien iba por el sexto local y quería ver solo pizzas tenía que subir hasta arriba. Es como tener que volver a la puerta del restaurante cada vez que quieres pedir algo.

Además, en Restaurantes los tipos de comida no estaban a la vista en el teléfono: había que abrir «Filtros».

## Decisión

1. **Se quedan arriba al bajar,** en dos filas bajas: el buscador y los tipos de comida, que se deslizan de lado. Ocupan 116 px de los 740 de un teléfono de 360 px de ancho. Quedan a la vista unos dos locales y medio.
2. **Una sombra suave solo cuando están fijos.** Es el token `tarjeta`, y dice «la lista pasa por debajo».
3. **Al tocar un tipo estando abajo, la lista vuelve a su comienzo.** Si no, la persona vería el final de una lista nueva y pensaría que hay menos locales. Si el comienzo ya se ve, nada se mueve.
4. **Los tipos de comida salen de «Filtros» en el teléfono,** con los mismos botones del Inicio. «Filtros», «Abierto ahora» y «Delivery» quedan en la fila siguiente.
5. **Recetas funciona igual,** con su color verde y sus categorías. Tres pantallas que se parecen deben usarse igual: lo que se aprende en una sirve en las otras.
6. **En la computadora, el buscador entra en el encabezado,** entre la marca y las secciones, y así no ocupa otra fila. En Inicio y en Recetas, debajo quedan los tipos de comida, todos a la vista. En Restaurantes siguen en los filtros de la izquierda, que también se quedan fijos.
7. **No tapa lo que se enfoca con el teclado** (WCAG 2.2, criterio 2.4.11). El **foco** es el borde azul que marca dónde está quien navega sin ratón. Al avanzar, la página deja libre el alto de la barra.
8. **Con la pantalla muy baja no se fija,** por ejemplo con el teléfono acostado: taparía casi toda la lista.

El código está en `frontend/src/componentes/BarraFija.jsx`, y las medidas, en `frontend/src/estilos.css`.

## Por qué, y qué descartamos

- **Dejar solo una lupa y abrir el buscador al tocarla:** ahorra una fila, pero suma un toque y esconde lo más usado.
- **Esconder la barra al bajar y mostrarla al subir:** gana espacio, pero aparece y desaparece sola, y cuesta más de aprender.
- **Un botón «Volver arriba»:** obliga a ir y volver. La barra evita el viaje.
- **Fijar también el encabezado en el teléfono:** la marca no ayuda a buscar, y la navegación ya está abajo.

## Consecuencias

- En Restaurantes, la lista empieza 48 px más abajo en el teléfono, por la fila nueva. A cambio, elegir un tipo de comida pasa de tres toques («Filtros», el tipo y «Ver locales») a uno.
- Si el tipo elegido tiene muy pocos resultados, la página queda corta y vuelve casi hasta arriba. El primer resultado siempre queda a la vista.
- Si sale un aviso, como «Hay una versión nueva», la barra se acomoda debajo.
- Los filtros de la computadora ahora se deslizan por dentro cuando no caben en una pantalla baja.
