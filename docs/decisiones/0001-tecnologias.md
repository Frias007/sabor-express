# 0001 · Las tecnologías elegidas y por qué

- **Fecha:** 25 de diciembre de 2026. Reúne lo elegido en la propuesta (octubre) y las versiones definidas el 17 de diciembre.
- **Estado:** aceptada al unir el PR n.º 1.
- **Figuras:** 19 (componentes) y 21 (despliegue).

## Contexto: qué necesitamos

Sabor Express debe funcionar en teléfonos y computadoras, medir distancias, cuidar las reglas de las reseñas y publicarse en internet. El equipo es de tres personas, maneja mejor Python, usa planes gratuitos y debe tener todo publicado el 4 de enero de 2027.

## Decisión: cómo se arma

Una arquitectura **cliente-servidor por capas**. El cliente (la app en el teléfono) pide y el servidor responde. Se comunican por una **API REST**, un conjunto de reglas para pedir y enviar datos por internet, con mensajes en formato JSON sobre HTTPS.

Dentro del backend se usa **MVT** (Modelo-Vista-Plantilla), el patrón de Django: el modelo son los datos, la vista es la lógica y la plantilla es la presentación. Como nuestras pantallas las hace React, la API responde JSON en lugar de plantillas.

## Por qué y qué descartamos

### Gestor de base de datos

| Elegimos | Para qué | Por qué | Otra opción y por qué no |
|---|---|---|---|
| **PostgreSQL** | Guardar usuarios, restaurantes, reseñas y recetas | Es libre, estable y relacional: nuestros datos están conectados entre sí (una reseña es de una persona y de un restaurante) | MongoDB: guarda documentos sueltos, y aquí las relaciones son lo importante |
| **PostGIS** | Calcular distancias (RF-08) | Le enseña a PostgreSQL a trabajar con coordenadas | Calcular la distancia a mano en Python: más lento y más fácil de equivocar |

### Frameworks y librerías

Un *framework* es un conjunto de herramientas y reglas ya preparadas para no empezar de cero.

| Elegimos | Para qué | Por qué | Otra opción y por qué no |
|---|---|---|---|
| **Python 3.13 y Django 5.2 LTS** | Backend | Trae usuarios, permisos y panel de administración. LTS significa soporte largo: hasta abril de 2028 | Flask: más liviano, pero habría que armar por separado lo que Django ya trae |
| **Django REST Framework** | Construir la API REST | Convierte los datos a JSON, los valida y controla los permisos | Escribir la API solo con Django: más código para lo mismo |
| **GeoDjango** | Usar PostGIS desde Python | Ya viene con Django | Escribir a mano las consultas geográficas |
| **React con Vite** | Frontend | Arma las pantallas con piezas que se reutilizan, como la tarjeta de un restaurante. Vite prepara los archivos para publicarlos | Plantillas de Django: mezclarían la presentación con la lógica, y queremos capas separadas |
| **Tailwind CSS v4** | Diseño | Se adapta a cualquier pantalla y usa nuestros [tokens](../diseno/tokens.md) por su nombre | Bootstrap: trae un aspecto propio que habría que cambiar |
| **PWA** | Instalarla en el teléfono | Una sola app sirve para Android, iPhone y computadora, sin tiendas | App nativa: habría que hacerla y publicarla aparte. Puede llegar después y usar la misma API |

### Servicios

| Elegimos | Para qué | Por qué | Lo que hay que cuidar |
|---|---|---|---|
| **GitHub** | Guardar el código y su historia | Al unir un cambio, avisa a Netlify y Render para que publiquen (*despliegue continuo*) | Es público: ni claves ni datos personales |
| **Netlify** | Publicar el frontend | Da una vista previa de cada pull request | El plan gratis tiene créditos por mes; conviene agrupar los cambios |
| **Render, con Docker** | Publicar el backend, en Virginia | Docker empaca el programa con todo lo que necesita, incluidas las librerías geográficas de GeoDjango | El plan gratis se duerme a los 15 minutos sin visitas: hay que abrir la app antes de mostrarla |
| **Supabase** | Alojar PostgreSQL, en East US | Ofrece PostGIS y está cerca de Render | El plan gratis se pausa tras 7 días con poca actividad |
| **Leaflet y OpenStreetMap** | Mapa dentro de la app | Son libres y no piden clave | Hay que mostrar el crédito de OpenStreetMap en el mapa |
| **Google Maps, por enlace** | Abrir la ruta (RF-09) | La gente ya lo usa, y un enlace no necesita clave de API | Se sale de la app al abrir la ruta |
| **Cloudinary** | Guardar y optimizar las fotos | Las fotos pesadas no cargan el servidor ni la base de datos | Su clave secreta vive solo en Render |

### Una sola puerta a los datos

Supabase puede abrir su propia API automática (la **Data API**). La apagamos. Así todo pasa por Django, que es donde se aplican las reglas. Si hubiera dos puertas, alguien podría entrar por la otra y, por ejemplo, borrar una reseña que el dueño no puede borrar (RN-03).

### Herramientas de apoyo

Git y GitHub (historia del código), Figma (presentar las pantallas), Postman (probar la API), Trello (tablero de tareas), PlantUML y Graphviz (diagramas) y Claude (escribe el código en la nube; el equipo pide, revisa y aprueba desde el navegador, sin instalar nada).

## Consecuencias

**Lo bueno**

- Se puede cambiar el diseño sin tocar la lógica ni los datos.
- Todo se publica con planes gratuitos.
- Otros estados y la fase futura se pueden agregar sin cambiar la arquitectura (RNF-11).

**Lo que hay que cuidar**

- Son varios servicios: si uno falla, esa parte de la app no responde.
- Render se duerme y Supabase se pausa. Hay que despertarlos antes de una demostración.
- Cambiar cualquiera de estas tecnologías requiere la aprobación de Jhonny y una ficha nueva.
