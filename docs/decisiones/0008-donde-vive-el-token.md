# 0008 · Dónde guarda la app el token

- **Fecha:** 31 de diciembre de 2026. Completa la [ficha 0005](0005-sesion-con-token.md), que dejó este punto para la Fase 4.
- **Estado:** aceptada al unir el pull request del Hilo 9 (conectar la app con la API).
- **Figuras:** 19 (componentes). No cambia.

## Contexto: qué necesitamos

Al iniciar sesión, Django entrega un token, que es como la ficha de un guardarropa (RF-10). La app debe guardarla en algún bolsillo. Si se pierde al cerrar la app, la persona tendría que escribir su contraseña cada vez que la abre.

## Decisión

El token se guarda en **localStorage**: una libreta que el navegador le da a cada sitio web y que no se borra al cerrar la app. Junto a él van el nombre, el correo, el rol y el estado de la persona, para saludarla enseguida. **La contraseña nunca se guarda.**

- **Al abrir la app**, vale lo guardado. Por detrás se le pregunta a Django si el token sigue sirviendo y qué rol tiene la persona.
- **Si Django ya no lo reconoce** (`401`), la app lo borra y sigue como visitante.
- **Al salir**, la app lo olvida al instante y le pide a Django que lo borre. Si el servidor duerme, insiste hasta lograrlo.
- **Entrar o salir en una pestaña** también cambia las demás.

El código está en `frontend/src/lib/sesionGuardada.js`.

## Por qué, y qué descartamos

| Opción | Por qué sí o por qué no |
|---|---|
| **localStorage** (elegida) | Resiste cerrar la app y apagar el teléfono. Funciona igual en Chrome, Edge, Firefox y Safari (RNF-09) |
| sessionStorage, la libreta de cada pestaña | Se borra al cerrar la pestaña: habría que entrar cada vez |
| Solo en la memoria de React | Se pierde hasta al recargar la página |
| Cookie que JavaScript no puede leer | Es la más protegida, pero aquí no sirve: Safari bloquea las cookies entre `netlify.app` y `onrender.com` (ficha 0005) |

## El riesgo y cómo lo cuidamos

Cualquier programa que corra **dentro de nuestra página** puede leer localStorage. Si alguien lograra meter el suyo, copiaría el token. Ese ataque se llama **XSS**. Tiene tres candados:

1. **React escribe todo como texto.** Si alguien pone un programa dentro de una reseña, se ve escrito, pero no se ejecuta.
2. **Una lista de invitados.** El archivo `frontend/public/_headers` le dice al navegador que solo ejecute programas nuestros y que solo hable con nuestra API. A esa regla se le llama **CSP** (*Content Security Policy*).
3. **El token se puede cortar.** Al cerrar sesión, Django lo borra y la copia deja de servir.

## Consecuencias

- En un teléfono prestado hay que cerrar la sesión al terminar.
- En iPhone, la app instalada y Safari tienen libretas separadas: la primera vez hay que entrar en cada una.
- Safari puede borrar la libreta de un sitio que pasa siete días sin visitas y no está instalado. La persona solo tendría que entrar otra vez.
- Si la app empieza a usar un servicio nuevo, hay que sumarlo a `_headers`. Si no, el navegador lo bloquea.
