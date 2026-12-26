# Registro de decisiones

Aquí queda una ficha corta por cada decisión importante: qué elegimos, por qué y qué descartamos. En arquitectura de software se le llama **ADR** (*Architecture Decision Record*, registro de decisión de arquitectura). Sirve para que cualquiera del equipo pueda responder «¿y por qué lo hicieron así?».

No cubre funciones de la app. Apoya el orden del proyecto (RNF-10) y explica lo que muestran las Figuras 19 y 21.

| N.º | Decisión | Estado |
|---|---|---|
| [0001](0001-tecnologias.md) | Las tecnologías elegidas y por qué | Aceptada al unir el PR n.º 1 |
| [0002](0002-pantallas-en-react.md) | Las pantallas se construyen primero en React y después se pasan a Figma | Aceptada al unir el PR del Hilo 2 |

La próxima ficha es la **0003**: los datos nuevos del restaurante y la tasa del día. Se escribe en la Fase 2, junto con el cambio de las Figuras 5, 11 y 22.

## Cómo agregar una ficha

1. Crea un archivo con el número siguiente y un nombre corto, por ejemplo `0003-datos-del-restaurante.md`.
2. Escribe cuatro partes: **contexto** (el problema), **decisión** (qué elegimos), **por qué y qué descartamos**, y **consecuencias** (lo bueno y lo que hay que cuidar).
3. Agrégala a la tabla de arriba.

Una ficha aceptada no se reescribe. Si la decisión cambia, se hace una ficha nueva que la reemplaza y así se conserva la historia.
