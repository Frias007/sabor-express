# Frontend · capa de presentación

Es el mesonero de Sabor Express: lo que la persona ve y toca. Muestra las pantallas, toma el pedido y lo lleva a la ventanilla (la API REST). No guarda datos ni decide reglas; eso lo hace la cocina, en `backend/`.

**Estado:** prototipo navegable de Inicio y Restaurantes, con cinco locales reales de Barinas y tres de ejemplo. Recetas, Mi cuenta y Gestión llegan en el siguiente hilo. En la Fase 4 este mismo prototipo se conecta con la API ([por qué se hizo así](../docs/decisiones/0002-pantallas-en-react.md)).

**Sitio en Netlify:** <https://sabor-express-barinas.netlify.app>. Cada pull request tiene además su propia vista previa: `https://deploy-preview-NÚMERO--sabor-express-barinas.netlify.app`.

**Tecnología:** React con Vite, Tailwind CSS v4 y PWA. Se publica en Netlify.

## Secciones

Siguen el mapa de pantallas de la Figura 20. Cada una lleva su color (ver los [tokens de diseño](../docs/diseno/tokens.md)).

| Sección | Color | Pantallas | Requisitos |
|---|---|---|---|
| Inicio | Neutro | Saludo regional y acceso a cada sección | RF-25 |
| Restaurantes | Naranja (`marca`) | Top de lugares, resultados de búsqueda, perfil, menú y precios, reseñas, cómo llegar | RF-01 a RF-09, RF-11 a RF-13 |
| Recetas | Verde (`recetas`) | Buscador, buscar por ingredientes, detalle, crear mi versión | RF-15 a RF-18 |
| Mi cuenta | Azul (`cuenta`) | Iniciar sesión o registrarse, mi cuenta, favoritos y recetas guardadas | RF-10, RF-14, RF-17 |
| Gestión | Morado (`gestion`) | Panel del dueño y panel del administrador | RF-19 a RF-24 |

## Cómo está organizado

```text
frontend/
├── index.html           La única página; React dibuja todo lo demás
├── public/              Íconos, datos para instalar la app, fotos provisionales y dibujos
└── src/
    ├── App.jsx          Mapa de pantallas: qué dirección muestra cada una
    ├── estilos.css      Los tokens de diseño
    ├── paginas/         Una pantalla por archivo
    ├── componentes/     Piezas que se repiten (tarjeta, buscador, botón «Ir»)
    ├── lib/             La ventanilla (api.js) y los formatos de precios, horas y textos
    └── ejemplo/         Cocina de mentira: datos y reglas hasta que exista Django
```

## Direcciones de las pantallas

| Pantalla (Figura 20) | Dirección | Requisitos |
|---|---|---|
| Inicio | `/` | RF-25 |
| Top de lugares | `/top` | RF-04 |
| Resultados de búsqueda | `/restaurantes` | RF-01 a RF-04 y RF-08 |
| Perfil del restaurante | `/restaurantes/15` | RF-05, RF-07 y RF-08 |
| Menú y precios | `/restaurantes/15/menu` | RF-06 |
| Reseñas | `/restaurantes/15/resenas` | RF-07 |
| Cómo llegar | `/restaurantes/15/como-llegar` | RF-08 y RF-09 |

## Cómo se comporta en los casos que la ERS no detalla

- **Orden:** gana la mejor nota, redondeada a un decimal. Si empatan, va primero el más cercano. También se puede ordenar por cercanía.
- **Sin permiso de ubicación:** la distancia se mide desde la Plaza Bolívar de Barinas, y la pantalla dice «del centro». La ubicación solo se pide al tocar el botón y no sale del navegador (RNF-07).
- **Local sin reseñas:** dice «Aún sin reseñas» en lugar de mostrar una nota, y no entra al Top. En los resultados cuenta como un 4,0, el punto de partida del promedio bayesiano.
- **Rango de precio:** usa el precio promedio de los productos disponibles: hasta $10, de $10 a $15 y más de $15.
- **Moto:** Google Maps no ofrece rutas de moto en Venezuela, así que se abre la ruta de carro.
- **Saludo sin cuenta:** el de Barinas, donde comienza la app. Con la sesión iniciada será el de la región de cada persona.

## Comandos

Los ejecuta Claude en la nube y Netlify al publicar. No hace falta instalar nada para revisar.

| Comando | Para qué |
|---|---|
| `npm install` | Descarga las librerías |
| `npm run dev` | Abre la app mientras se programa |
| `npm test` | Ejecuta las pruebas |
| `npm run lint` | Revisa el código, como un corrector ortográfico |
| `npm run build` | Prepara los archivos que se publican, en `dist/` |

## Reglas para todas las pantallas

- **RNF-01:** las tareas principales se hacen en tres toques o menos.
- **RNF-02:** se ven bien desde 360 px de ancho y en computadora.
- **RNF-03:** se puede instalar en Android, iPhone y computadora.
- **RNF-09:** funcionan en Chrome, Edge, Firefox y Safari.
- **RNF-12:** textos en español de Venezuela, con tono cercano.

> **Ojo con las claves.** Todo lo que está en el frontend llega al navegador y cualquiera lo puede leer. Por eso aquí nunca va una clave secreta, ni siquiera en una variable de entorno: Vite publica las que empiezan por `VITE_`.
