# 0011 · Los restaurantes se ven al abrir la app

- **Fecha:** 31 de diciembre de 2026. Jhonny pidió ver todos los restaurantes en el Inicio, con un botón «Todos» activo y otro «Top», como en Recetas.
- **Estado:** aceptada al unir el pull request del Hilo 12.
- **Figuras:** 20 (mapa de navegación). No cambia: el Inicio sigue llevando a las mismas pantallas.

## Contexto: qué necesitamos

El Inicio mostraba solo los tres primeros del Top. Para ver los demás había que buscar o cambiar de pantalla. Es como un mesonero que esconde el menú y pregunta primero qué quieres.

Además, los tipos de comida se veían y funcionaban distinto en cada parte: en el Inicio eran cuadros que llevaban a otra pantalla; en Recetas, píldoras que cambiaban la lista ahí mismo.

## Decisión

1. **La lista completa, al entrar.** «Todos» está activo y ordena como siempre: por valoración y, si empatan, por distancia (RF-03).
2. **Un toque cambia la lista ahí mismo.** «Top» deja los mejor valorados, con su puesto, y cada tipo de comida deja los locales que lo venden.
3. **Un solo patrón de botones.** Inicio, Restaurantes y Recetas usan las mismas píldoras. Solo cambia el color de cada área. El detalle está en [docs/diseno](../diseno/README.md#los-botones-para-filtrar).
4. **De 10 en 10.** Si hay más, sale «Ver más locales».
5. **Recetas no se esconde.** «¿Hoy cocinas tú?» queda antes de la lista.

El código está en `frontend/src/paginas/Inicio.jsx` y `frontend/src/componentes/Pildoras.jsx`.

## Por qué, y qué descartamos

- **Cuadros con ícono en las dos pantallas:** ocupaban dos filas del teléfono y empujaban la lista hacia abajo, que es justo lo que se quería mostrar. De ellos quedó el ícono, ahora también en Recetas.
- **Quitar la pantalla del Top:** está en la Figura 20 y explica cómo se calcula. Se llega desde el Inicio con «¿Cómo se elige?».
- **Poner también los filtros en el Inicio:** ya están en Restaurantes. Repetirlos lo llenaría de botones.

## Consecuencias

- Lo elegido queda en la dirección, por ejemplo `/?categoria=6`. Por eso, al volver de un local, la lista sigue igual.
- En el teléfono no se ven todos los tipos de una vez: la fila se desliza. El último botón se ve cortado para que se note que hay más.
- La API no cambió: ya tenía lo necesario.
