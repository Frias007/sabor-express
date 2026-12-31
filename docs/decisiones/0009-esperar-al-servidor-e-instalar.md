# 0009 · La app espera al servidor y se instala

- **Fecha:** 31 de diciembre de 2026. Jhonny pidió el aviso «Despertando el servidor…» y que la app reintente sola, sin dar error.
- **Estado:** aceptada al unir el pull request del Hilo 9 (conectar la app con la API).
- **Figuras:** 19 (componentes) y 21 (despliegue). Ninguna cambia.

## Contexto: qué necesitamos

Render apaga el servidor gratis a los 15 minutos sin visitas. Encenderlo tarda cerca de un minuto, y en ese rato nadie contesta. Sin cuidado, la primera persona del día vería un error (RNF-05).

Además, la app debe poder instalarse en el teléfono y en la computadora (RNF-03).

## Decisión 1: avisar y seguir intentando

Es como llegar cuando el cocinero viene en camino: el mesonero te lo dice y espera contigo.

1. Si nadie contesta en 3 segundos, aparece **«Despertando el servidor…»**.
2. La app vuelve a pedir sola, con pausas de 1, 2, 3 y 5 segundos.
3. Apenas contesta, el aviso se va y la pantalla se llena.

Si falta el internet, el aviso lo dice. Si el servidor ya había contestado hace poco, dice que está tardando.

**No todo se puede repetir.** Pedir dos veces la lista de restaurantes no cambia nada. Enviar dos veces una receta crearía dos. Por eso, antes de publicar algo, la app primero despierta al servidor con `GET /salud` y después envía **una sola vez**. Si la conexión se corta justo ahí, lo explica y la persona decide.

| Pedido | ¿Se repite solo? |
|---|---|
| Consultar (`GET`), guardar o quitar un favorito (`PUT`, `DELETE`) | Sí: el resultado es el mismo |
| Iniciar sesión y confirmar la visita | Sí: dos veces el mismo día es una sola visita |
| Registrarse, reseñar, reportar, publicar y valorar recetas | No: se despierta al servidor y se envía una vez |

**Descartado:** un servicio que visite la API cada 10 minutos para que nunca se duerma. Suma otra cuenta que cuidar y gasta las horas gratis de Render.

## Decisión 2: un service worker propio y pequeño

Un **service worker** es un ayudante que el navegador guarda aparte y que atiende aunque no haya internet. El nuestro (`frontend/src/sw.js`) guarda los archivos de la app: la página, los programas, la letra y los íconos.

- **La página se pide primero a internet.** Así, quien abre la app recibe siempre la última versión publicada. La copia guardada se usa solo sin conexión.
- **Nunca guarda lo que responde la API.** Ahí hay datos de cada persona, y un precio viejo engaña. Sin internet, la app abre y avisa, pero no muestra restaurantes.

**Descartado:** la librería `vite-plugin-pwa`. Hace lo mismo y mucho más, pero suma dependencias. El nuestro cabe en una pantalla y cualquiera del equipo lo puede explicar.

## Consecuencias

- La primera visita después de un rato sigue tardando cerca de un minuto. Antes de la presentación conviene abrir la app con tiempo.
- El tiempo de RNF-04 (3 segundos por búsqueda) se mide con el servidor despierto.
