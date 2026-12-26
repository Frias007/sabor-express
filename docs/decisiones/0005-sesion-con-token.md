# 0005 · La sesión con token, su tabla y el límite de intentos

- **Fecha:** 26 de diciembre de 2026. Jhonny aprobó el token, que se borre al salir y el límite de intentos.
- **Estado:** aceptada al unir el pull request del Hilo 7 (API de cuenta, reseñas y recetas).
- **Figuras:** 3 (usuario registrado) y 22 (tablas). Ninguna cambia.

## Contexto: qué necesitamos

Para opinar, guardar favoritos o publicar una receta hay que iniciar sesión (RF-10, RN-01). Pero cada pedido que llega a la API es independiente: Django no recuerda quién hizo el anterior. Hace falta algo que la app muestre cada vez para decir «soy María».

## Decisión 1: un token

Un **token** es como la ficha de un guardarropa. María entrega su correo y su contraseña una sola vez, y Django le da una ficha con 40 letras y números al azar. Desde ahí, la app muestra la ficha en cada pedido y no vuelve a enviar la contraseña:

```text
Authorization: Token 9f2c…
```

1. **Al entrar o registrarse** (`POST /sesion` o `POST /cuentas`), Django responde con el token.
2. **En cada pedido**, Django busca el token en su tabla y así sabe quién es y qué rol tiene.
3. **Al cerrar sesión** (`DELETE /sesion`), Django borra el token. Si alguien lo había copiado, ya no le sirve.

Usamos el token que ya trae Django REST Framework. No agregamos ninguna librería.

## La tabla `authtoken_token`

La crea Django REST Framework. Es una tabla técnica, como `django_migrations`: no guarda datos de Sabor Express, así que no va en la Figura 22.

| Columna | Qué guarda |
|---|---|
| `key` | El token. Es la clave primaria |
| `user_id` | De quién es. No se repite: hay **un token por cuenta** |
| `created` | Cuándo se creó |

## Por qué no usamos cookies

Una **cookie** es una nota que el navegador guarda y envía solo, sin que la app haga nada. Es la forma clásica de recordar una sesión, y funciona muy bien cuando la página y el servidor comparten dirección. Aquí no la comparten: React está en `netlify.app` y Django en `onrender.com`.

| Opción | Por qué sí o por qué no |
|---|---|
| **Token** (elegida) | Funciona igual en todos los navegadores (RNF-09) y se explica en una frase |
| Cookie de sesión | Para el navegador sería una cookie «de otro sitio». Safari, el de los iPhone, las bloquea: la persona entraría y al siguiente toque estaría afuera |
| | Como la cookie viaja sola, otra página podría hacer pedidos en nombre de la persona. Ese ataque se llama CSRF y obliga a agregar otra protección. El token no viaja solo |
| JWT, un token que lleva los datos firmados por dentro | No hace falta una tabla, pero no se puede borrar al cerrar sesión: sigue sirviendo hasta que se vence. Jhonny pidió que se borre |

## Decisión 2: un límite de intentos

Sin límite, un programa puede probar miles de contraseñas por hora. Contamos los intentos fallidos durante 15 minutos:

| Se cuenta por | Máximo de fallos | Qué frena |
|---|---|---|
| Correo | 5 | Probar muchas contraseñas con una misma cuenta, aunque sea desde varios lugares |
| Conexión a internet | 30 | Probar una contraseña común con muchos correos |

Al pasar el límite, la API responde `429` y ni siquiera mira la contraseña. A los 15 minutos la cuenta vuelve a cero. Si la persona acierta antes, su correo también queda en cero.

- **La conexión tiene un número más alto** porque en un salón de clases muchas personas comparten el mismo wifi. Solo suman los fallos.
- **El intento se anota antes de revisar la contraseña.** Si se anotara después, muchos pedidos al mismo tiempo pasarían sin contarse.
- **El mensaje no dice qué falló.** «El correo o la contraseña no coinciden» no revela si ese correo tiene cuenta.
- **La cuenta vive en la memoria del servidor**, no en una tabla. Es rápido y no guarda nada de nadie, pero se pierde si el servidor se reinicia.

## Decisión 3: cerrado, salvo que se abra

Cualquiera puede consultar, pero para guardar algo la API pide la sesión **por defecto**. Si mañana alguien agrega un pedido y olvida protegerlo, queda cerrado y no abierto (RNF-06). Solo registrarse e iniciar sesión se abren a propósito.

## Consecuencias

**Lo bueno**

- La sesión se puede cortar de inmediato: basta con borrar una fila.
- La contraseña viaja una sola vez, por HTTPS, y se guarda como *hash*.

**Lo que hay que cuidar**

- **Un token por cuenta:** quien cierra sesión en el teléfono también la cierra en la computadora.
- **El token no se vence solo.** Dura hasta que la persona cierra sesión.
- **El token abre la cuenta**, así que se cuida como una llave: no se escribe en los registros ni en la dirección de la página. En la Fase 4 se decide dónde lo guarda la app.
- **Alguien podría fallar a propósito con el correo de otra persona** y dejarla 15 minutos sin poder entrar. Quien ya tenía la sesión abierta no lo nota. Lo aceptamos, porque la otra opción es dejar que prueben contraseñas sin fin.
- **La conexión se lee de `CF-Connecting-IP`**, que escribe Cloudflare, el servicio que está delante de Render. No usamos `X-Forwarded-For`, la cabecera más conocida, porque cualquiera puede enviarla inventada. Si algún día la de Cloudflare no llegara, sigue el límite por correo.
- **Si el servidor pasa a varios procesos**, cada uno llevaría su propia cuenta. Habría que usar una memoria compartida.
