# 0004 · Cómo responde la API y quién puede usarla

- **Fecha:** 26 de diciembre de 2026.
- **Estado:** aceptada al unir el pull request del Hilo 6 (API de restaurantes).
- **Figuras:** 18 (secuencia «Cómo llegar»), 19 (componentes) y 21 (despliegue). Ninguna cambia.

## Contexto: qué necesitamos

React está publicado en Netlify y Django en Render: son dos direcciones distintas. La API es la ventanilla por donde se hablan. Hay que decidir cómo se piden las cosas, quién hace cada cuenta y qué páginas pueden usar esa ventanilla.

## Decisión 1: solo nuestra página entra (CORS)

**CORS** es la lista de invitados que Django le da al navegador: dice qué páginas web pueden leer sus respuestas. Jhonny pidió permitir solo dos:

| Página | Para qué |
|---|---|
| `https://sabor-express-barinas.netlify.app` | La app publicada |
| `https://deploy-preview-N--sabor-express-barinas.netlify.app` | Las vistas previas, donde N es el número del pull request |

Cualquier otra queda fuera, también una que se llame parecido. Usamos `django-cors-headers`, la librería habitual de Django para esto, y una prueba automática intenta entrar con doce direcciones que no son nuestras.

**Lo que CORS no hace.** No es una cerradura: la lista la respeta el navegador. Quien abra una consulta pública escribiendo su dirección verá los datos, y está bien, porque son los que ve cualquier visitante. Lo privado lo protegerá la sesión (RF-10) y los permisos de cada rol (RNF-06).

## Decisión 2: cada quien hace lo que sabe

| Quién | Qué hace | Por qué |
|---|---|---|
| PostgreSQL con PostGIS | Mide la distancia, cuenta las estrellas y descarta por categoría, distancia y delivery | Ya tiene los datos y un índice para el mapa, como el de un libro |
| Django | Compara palabras sin acentos ni plurales, mira si está abierto, calcula la nota y ordena | Son reglas nuestras: se leen y se prueban fácil en Python |
| React | Muestra, y arma el enlace de Google Maps con las coordenadas | Así está en la Figura 18, y la ubicación de la persona no pasa por nadie más (RNF-07) |

## Decisión 3: las respuestas se parecen a lo que la pantalla ya usa

Las pantallas de la Fase 1 ya definieron qué datos necesitan. La API responde con esos mismos nombres, para que conectarlas en la Fase 4 sea cambiar una sola pieza (`frontend/src/lib/api.js`).

## Por qué y qué descartamos

| Opción | Por qué sí o por qué no |
|---|---|
| **CORS con dos direcciones** (elegida) | Nadie puede montar otra página que use nuestra API desde el navegador de la gente |
| CORS abierto a todos | Una línea menos, pero cualquier página podría usarla |
| **Buscar las palabras en Python** (elegida) | Usa las mismas reglas que el prototipo, y con los locales de la demo responde en unas dos décimas de segundo, aun con la poca potencia del plan gratis |
| Buscar las palabras en PostgreSQL | Conviene con miles de locales. Hoy agrega una extensión y otra forma de comparar, sin que se note |
| **La nota calculada en cada consulta** (elegida) | Siempre está al día: al ocultar una reseña, deja de contar en ese momento (RN-04) |
| La nota guardada en una columna | Más rápida con muchísimas reseñas, pero la Figura 22 no la tiene y habría que actualizarla con cada cambio |

## Consecuencias

**Lo bueno**

- Las reglas de búsqueda, nota y horario viven en un solo lugar, con pruebas.
- Una búsqueda hace cinco consultas a la base, haya un restaurante o cien.

**Lo que hay que cuidar**

- Si cambia el nombre del sitio en Netlify, hay que cambiarlo también en `backend/config/settings.py`.
- Si Sabor Express crece a toda Venezuela, con miles de locales, la búsqueda por palabras y el orden pasan a PostgreSQL. La API no cambiaría por fuera.
- Un React abierto en una computadora (`localhost`) no está en la lista. Para probar así se usa el *proxy* de Vite, que hace de intermediario.
