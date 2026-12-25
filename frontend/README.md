# Frontend · capa de presentación

Es el mesonero de Sabor Express: lo que la persona ve y toca. Muestra las pantallas, toma el pedido y lo lleva a la ventanilla (la API REST). No guarda datos ni decide reglas; eso lo hace la cocina, en `backend/`.

**Estado:** solo la estructura. En la Fase 1 nacen aquí las pantallas como prototipo, con datos de ejemplo. En la Fase 4 ese mismo prototipo se conecta con la API.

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

## Reglas para todas las pantallas

- **RNF-01:** las tareas principales se hacen en tres toques o menos.
- **RNF-02:** se ven bien desde 360 px de ancho y en computadora.
- **RNF-03:** se puede instalar en Android, iPhone y computadora.
- **RNF-09:** funcionan en Chrome, Edge, Firefox y Safari.
- **RNF-12:** textos en español de Venezuela, con tono cercano.

> **Ojo con las claves.** Todo lo que está en el frontend llega al navegador y cualquiera lo puede leer. Por eso aquí nunca va una clave secreta, ni siquiera en una variable de entorno: Vite publica las que empiezan por `VITE_`.
