# Frontend · capa de presentación

Es el mesonero de Sabor Express: lo que la persona ve y toca. Muestra las pantallas, toma el pedido y lo lleva a la ventanilla (la API REST). No guarda datos ni decide reglas; eso lo hace la cocina, en `backend/`.

**Estado:** las 16 pantallas de la Figura 20 trabajan con la API: lo que alguien guarda queda en la base de datos y lo ven los demás. Las pantallas nacieron como prototipo en React ([por qué se hizo así](../docs/decisiones/0002-pantallas-en-react.md)).

**Sitio en Netlify:** <https://sabor-express-barinas.netlify.app>. Cada pull request tiene además su propia vista previa: `https://deploy-preview-NÚMERO--sabor-express-barinas.netlify.app`.

**Tecnología:** React con Vite, Tailwind CSS v4 y PWA. Se publica en Netlify.

## Secciones

Siguen el mapa de pantallas de la Figura 20. Cada una lleva su color (ver los [tokens de diseño](../docs/diseno/tokens.md)).

| Sección | Color | Pantallas | Requisitos |
|---|---|---|---|
| Inicio | Neutro | Saludo regional, los restaurantes a la vista y acceso a cada sección | RF-02 a RF-04 y RF-25 |
| Restaurantes | Naranja (`marca`) | Top de lugares, resultados de búsqueda, perfil, menú y precios, reseñas, cómo llegar | RF-01 a RF-09, RF-11 a RF-13 |
| Recetas | Verde (`recetas`) | Buscador, buscar por ingredientes, detalle, crear mi versión | RF-15 a RF-18 |
| Mi cuenta | Azul (`cuenta`) | Iniciar sesión o registrarse, mi cuenta, favoritos y recetas guardadas | RF-10, RF-14, RF-17 |
| Gestión | Morado (`gestion`) | Panel del dueño y panel del administrador | RF-19 a RF-24 |

## Cómo está organizado

```text
frontend/
├── index.html           La única página; React dibuja todo lo demás
├── public/              Íconos, datos para instalar la app y dibujos
└── src/
    ├── App.jsx          Mapa de pantallas: qué dirección muestra cada una
    ├── estilos.css      Los tokens de diseño
    ├── paginas/         Una pantalla por archivo: restaurantes/, recetas/, cuenta/ y gestion/
    ├── componentes/     Piezas que se repiten (tarjeta, buscador, botón, formulario)
    ├── lib/             La ventanilla (api.js), la sesión y los formatos de precios, horas y textos
    └── sw.js            El ayudante que deja la app instalada y la abre sin internet
```

## Cómo habla con Django

Las pantallas no saben de direcciones ni de tokens: solo llaman a funciones con nombre, como `buscarRestaurantes`.

| Archivo de `lib/` | Qué hace |
|---|---|
| `api.js` | La ventanilla: una función por cada pedido de la [API REST](../backend/README.md#la-ventanilla-la-api-rest) |
| `servidor.js` | El camino: envía el pedido con el token, espera y, si el servidor duerme, insiste ([ficha 0009](../docs/decisiones/0009-esperar-al-servidor-e-instalar.md)) |
| `errores.js` | Traduce los errores de Django: un aviso general o uno por cada campo |
| `sesionGuardada.js` | Guarda el token en el teléfono ([ficha 0008](../docs/decisiones/0008-donde-vive-el-token.md)) |
| `useConsulta.js` y `useEnvio.js` | Lo que usa cada pantalla para pedir datos y para guardarlos |
| `fotos.js` | Achica la foto antes de enviarla y le quita los datos escondidos, como el lugar donde se tomó |
| `useGuardado.js` | Sabe si un formulario tiene cambios y qué debe decir su botón |
| `version.js` | Avisa si se publicó una versión nueva con la app abierta, y cuando ya se actualizó ([ficha 0010](../docs/decisiones/0010-aviso-de-version-nueva.md)) |
| `tiposDeComida.js` | El orden y el ícono de cada tipo de comida ([ficha 0012](../docs/decisiones/0012-orden-de-los-tipos-de-comida.md)) |
| `useFijada.js`, `useAltoEnCss.js` y `volverALaLista.js` | La barra que se queda fija al bajar: cuándo lleva sombra, cuánto mide y cómo vuelve la lista a su comienzo ([ficha 0013](../docs/decisiones/0013-barra-fija-al-bajar.md)) |
| `region.js` y `estados.js` | El saludo de quien no tiene cuenta y en qué estado está, calculado en el teléfono ([ficha 0015](../docs/decisiones/0015-ubicacion-y-saludo-del-visitante.md)) |
| `demo.js` | Dice qué locales son inventados. La base de datos no lo sabe |

**Buscar «pizza», paso a paso:** la pantalla llama a `buscarRestaurantes`. `api.js` arma la dirección `/restaurantes?q=pizza` y `servidor.js` la envía. Django busca en PostgreSQL y responde en JSON. React dibuja una tarjeta por cada local.

**Subir una foto, paso a paso:** el dueño la elige y `fotos.js` hace una copia en JPG de 1600 px como máximo. `servidor.js` la envía como archivo, no como JSON. Django comprueba que el local sea suyo y que de verdad sea una foto, la guarda en Cloudinary y anota el enlace en PostgreSQL ([ficha 0007](../docs/decisiones/0007-api-de-gestion-y-fotos.md)). Si se eligen varias, van de una en una: si una falla, las anteriores ya quedaron.

## Cómo se instala (RNF-03)

- **Android (Chrome):** menú de los tres puntos y «Instalar app» o «Agregar a la pantalla principal».
- **iPhone (Safari):** botón Compartir y «Agregar a inicio».
- **Computadora (Chrome o Edge):** el ícono de instalar, a la derecha de la dirección.

## Direcciones de las pantallas

| Pantalla (Figura 20) | Dirección | Requisitos |
|---|---|---|
| Inicio | `/`, con `?top=1` o `?categoria=6` según lo que se toque | RF-02 a RF-04 y RF-25 |
| Top de lugares | `/top` | RF-04 |
| Resultados de búsqueda | `/restaurantes` | RF-01 a RF-04 y RF-08 |
| Perfil del restaurante | `/restaurantes/15` | RF-05, RF-07 y RF-08 |
| Menú y precios | `/restaurantes/15/menu` | RF-06 |
| Reseñas | `/restaurantes/15/resenas` | RF-07, RF-12 y RF-13 |
| Cómo llegar | `/restaurantes/15/como-llegar` | RF-08, RF-09 y RF-11 (confirmar visita) |
| Buscador de recetas | `/recetas` | RF-15 |
| Buscar por ingredientes | `/recetas/ingredientes` | RF-16 |
| Detalle de la receta | `/recetas/1` | RF-15 y RF-17 (guardar y valorar) |
| Crear mi versión | `/recetas/1/version` | RF-18 |
| Crear receta (el mismo formulario, en blanco) | `/recetas/nueva` | RF-17 |
| Iniciar sesión o registrarse | `/cuenta/entrar` y `/cuenta/registrarse` | RF-10 |
| Mi cuenta | `/cuenta` | RF-10 |
| Favoritos y recetas guardadas | `/cuenta/guardados` | RF-14 y RF-17 |
| Registrar o reclamar un local | `/gestion/registrar` | RF-19 |
| Panel del dueño | `/gestion/dueno`, con `/horario`, `/menu` y `/resenas` | RF-20 y RF-21 |
| Panel del administrador | `/gestion/administrador`, con `/reportes` y `/contenido` | RF-22 a RF-24 |

## Cómo se comporta en los casos que la ERS no detalla

- **Orden:** gana la mejor nota, redondeada a un decimal. Si empatan, va primero el más cercano. También se puede ordenar por cercanía.
- **Sin permiso de ubicación:** la distancia se mide desde la Plaza Bolívar de Barinas, y la pantalla dice «del centro». La ubicación solo se pide al tocar el botón; si la persona ya había dado permiso, se usa sola. A Django le llega redondeada a una cuadra, solo para medir: no se guarda ni se comparte con nadie (RNF-07).
- **Local sin reseñas:** dice «Aún sin reseñas» en lugar de mostrar una nota, y no entra al Top. En los resultados cuenta como un 4,0, el punto de partida del promedio bayesiano.
- **Rango de precio:** usa el precio promedio de los productos disponibles: hasta $10, de $10 a $15 y más de $15.
- **Restaurantes en el Inicio:** al entrar está activo «Todos», en el orden de siempre. «Top» y cada tipo de comida cambian la lista ahí mismo, y al volver de un local sigue igual. Salen de 10 en 10, con «Ver más locales» ([ficha 0011](../docs/decisiones/0011-restaurantes-en-el-inicio.md)).
- **Tipos de comida:** los del Inicio y los de Recetas comparten nombre, ícono y orden ([ficha 0012](../docs/decisiones/0012-orden-de-los-tipos-de-comida.md)). Los que agregue el administrador van al final. «Platos fuertes» no lleva botón en Inicio ni en Restaurantes, porque casi todos los locales lo tienen. Uno que hoy no venda ningún local no se muestra, para no llevar a una lista vacía; sale solo cuando un dueño lo marca en su panel.
- **Barra fija:** en Inicio, Restaurantes y Recetas, el buscador y los tipos de comida se quedan arriba al bajar. Tocar un tipo devuelve la lista a su comienzo ([ficha 0013](../docs/decisiones/0013-barra-fija-al-bajar.md)).
- **Moto:** Google Maps no ofrece rutas de moto en Venezuela, así que se abre la ruta de carro.
- **Saludo sin cuenta:** el del estado que la persona elija; si no, el de donde está, si compartió su ubicación; y si no, el de Barinas. Con la sesión iniciada es el de la región de cada persona ([ficha 0015](../docs/decisiones/0015-ubicacion-y-saludo-del-visitante.md)).
- **Una opinión por persona:** cada cuenta deja una sola reseña por local y una sola valoración por receta. Así nadie infla una nota.
- **Nota de las recetas:** usa el mismo promedio bayesiano de los restaurantes.
- **Recetas sin foto:** la tabla `receta` de la Figura 24 no tiene ese campo. Cada categoría se muestra con un ícono.
- **Ingrediente que no está en la lista:** quien publica una receta lo escribe y se suma. Si ya existe con otro acento o en plural, se usa el que había.
- **Quién pasa a ser dueño:** la cuenta cambia a dueño al enviar el registro o el reclamo. El local no se publica hasta que el administrador lo aprueba. Si lo que reclama ya está publicado, sigue visible mientras tanto.
- **Botón de guardar en los paneles:** dice «Guardado ✓» y está apagado si no hay cambios, se activa al cambiar algo y dice «Guardando…» mientras guarda. En algo nuevo, como un plato por agregar, espera apagado con su propio nombre. Un local rechazado siempre se puede enviar otra vez a revisión.
- **Reclamar un local:** la persona escribe cómo se puede comprobar que es suyo. Ese mensaje y su correo los ve solo el administrador.
- **Orillas del teléfono:** arriba va la hora y abajo la raya para salir de la app, donde el toque no llega. `estilos.css` mide esas orillas (`--orilla-arriba` y `--orilla-abajo`), y todo lo que se quede fijo en la pantalla debe usarlas.
- **«← Volver»:** regresa a la pantalla anterior. Con un enlace directo no hay anterior, así que lleva a la sección. Desde los paneles va siempre a Mi cuenta, donde está «Cerrar sesión».
- **Quitar una foto o un plato:** la app pregunta antes, porque no se puede deshacer.
- **Dos administradores a la vez:** si otro decidió primero, la app lo dice y pone la lista al día.
- **Nombre del local:** el dueño edita sus datos, menos el nombre que el administrador aprobó.
- **Reseña oculta:** es una decisión final, como en la Figura 16. La persona que modera primero la pasa a «En revisión».
- **Tasa del día:** llega sola del BCV, y el menú dice de dónde salió y de qué día es. Si el administrador registra una, reemplaza a la de hoy ([ficha 0014](../docs/decisiones/0014-tasa-del-dia-automatica.md)).
- **Categoría en uso:** no se puede quitar mientras un local o una receta la tenga.

## Cuentas y permisos

- La persona se registra o inicia sesión y Django le entrega un token. La sesión sigue abierta al cerrar la app.
- Quien no tiene cuenta puede mirar todo. Al tocar algo que la necesita (guardar, reseñar, confirmar visita), la app le invita a entrar y después lo devuelve a donde estaba.
- La pantalla revisa la sesión y el rol (`SoloPara.jsx`), pero la que protege de verdad es la API: lo que está en el navegador se puede cambiar.

| Quién | Registrar o reclamar | Panel del dueño | Panel del administrador |
|---|---|---|---|
| Visitante | Le pide entrar | Le pide entrar | Le pide entrar |
| USUARIO | Sí, y pasa a ser DUEÑO | No | No |
| DUEÑO | Sí | Sí, solo sus locales | No |
| ADMINISTRADOR | No: quien aprueba no puede tener locales | No | Sí |

- El rol de administrador lo asigna el equipo en Supabase ([cómo se hace](../backend/README.md#la-cuenta-de-administrador)). La app se entera al abrir **Mi cuenta**.
- Las vistas previas de Netlify usan **la misma base de datos** que la app publicada. Para probar reseñas, mejor en un local marcado «Ejemplo».

## Comandos

Los ejecuta Claude en la nube y Netlify al publicar. No hace falta instalar nada para revisar.

| Comando | Para qué |
|---|---|
| `npm install` | Descarga las librerías |
| `npm run dev` | Abre la app mientras se programa. Necesita el Django de `backend/` encendido en el puerto 8000 |
| `npm test` | Ejecuta las pruebas |
| `npm run lint` | Revisa el código, como un corrector ortográfico |
| `npm run build` | Prepara los archivos que se publican, en `dist/` |

## Reglas para todas las pantallas

- **RNF-01:** las tareas principales se hacen en tres toques o menos.
- **RNF-02:** se ven bien desde 360 px de ancho y en computadora.
- **RNF-03:** se puede instalar en Android, iPhone y computadora.
- **RNF-09:** funcionan en Chrome, Edge, Firefox y Safari.
- **RNF-12:** textos en español de Venezuela, con tono cercano ([guía de textos](../docs/diseno/textos.md)).

> **Ojo con las claves.** Todo lo que está en el frontend llega al navegador y cualquiera lo puede leer. Por eso aquí nunca va una clave secreta, ni siquiera en una variable de entorno: Vite publica las que empiezan por `VITE_`.
