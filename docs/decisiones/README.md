# Registro de decisiones

Aquí queda una ficha corta por cada decisión importante: qué elegimos, por qué y qué descartamos. En arquitectura de software se le llama **ADR** (*Architecture Decision Record*, registro de decisión de arquitectura). Sirve para que cualquiera del equipo pueda responder «¿y por qué lo hicieron así?».

No cubre funciones de la app. Apoya el orden del proyecto (RNF-10) y explica lo que muestran las Figuras 19 y 21.

| N.º | Decisión | Estado |
|---|---|---|
| [0001](0001-tecnologias.md) | Las tecnologías elegidas y por qué | Aceptada al unir el PR n.º 1 |
| [0002](0002-pantallas-en-react.md) | Las pantallas se construyen primero en React y después se pasan a Figma | Aceptada al unir el PR del Hilo 2 |
| [0003](0003-modelo-de-datos.md) | Los datos que faltaban y cómo quedó el modelo | Aceptada al unir el PR del Hilo 4 |
| [0004](0004-api-de-restaurantes-y-cors.md) | Cómo responde la API y qué páginas pueden usarla (CORS) | Aceptada al unir el PR del Hilo 6 |
| [0005](0005-sesion-con-token.md) | La sesión con token, por qué no cookies y el límite de intentos | Aceptada al unir el PR del Hilo 7 |
| [0006](0006-un-dueno-no-resena-su-local.md) | Un dueño no puede reseñar su propio local | Aceptada al unir el PR del Hilo 8 |
| [0007](0007-api-de-gestion-y-fotos.md) | Los permisos de la gestión y el camino de las fotos | Aceptada al unir el PR del Hilo 8 |
| [0008](0008-donde-vive-el-token.md) | Dónde guarda la app el token y cómo se protege | Aceptada al unir el PR del Hilo 9 |
| [0009](0009-esperar-al-servidor-e-instalar.md) | La app espera al servidor dormido y se instala | Aceptada al unir el PR del Hilo 9 |
| [0010](0010-aviso-de-version-nueva.md) | La app avisa cuando hay una versión nueva | Aceptada al unir el PR del Hilo 11 |
| [0011](0011-restaurantes-en-el-inicio.md) | Los restaurantes se ven al abrir la app, con los mismos botones de Recetas | Aceptada al unir el PR del Hilo 12 |
| [0012](0012-orden-de-los-tipos-de-comida.md) | Un orden fijo para los tipos de comida, el mismo en toda la app | Aceptada al unir el PR del Hilo 13 |
| [0013](0013-barra-fija-al-bajar.md) | El buscador y los tipos de comida se quedan fijos al bajar, en Inicio, Restaurantes y Recetas | Aceptada al unir el PR del Hilo 13 |
| [0014](0014-tasa-del-dia-automatica.md) | La tasa del BCV llega sola una vez al día, y el administrador puede cambiarla | Aceptada al unir el PR del Hilo 15 |
| [0015](0015-ubicacion-y-saludo-del-visitante.md) | La ubicación se ofrece en el Inicio, y quien no tiene cuenta recibe el saludo de su estado | Aceptada al unir el PR del Hilo 15 |

## Cómo agregar una ficha

1. Crea un archivo con el número siguiente y un nombre corto, por ejemplo `0016-nombre-de-la-decision.md`.
2. Escribe cuatro partes: **contexto** (el problema), **decisión** (qué elegimos), **por qué y qué descartamos**, y **consecuencias** (lo bueno y lo que hay que cuidar).
3. Agrégala a la tabla de arriba.

Una ficha aceptada no se reescribe. Si la decisión cambia, se hace una ficha nueva que la reemplaza y así se conserva la historia.
