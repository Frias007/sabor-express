# 0014 · La tasa del BCV llega sola

- **Fecha:** 1 de enero de 2027. Jhonny lo pidió ese día.
- **Estado:** aceptada al unir el pull request del Hilo 15.
- **Requisitos:** RF-06 (precios en $ y Bs), RF-24 (gestionar contenido), RNF-05 (disponible) y RNF-08 (rechaza datos inválidos).
- **Figuras:** cambian la 11 y la 22, en `TasaCambio` / `tasa_cambio`, y la 19 y la 21, que ahora muestran DolarApi entre los servicios externos. Las demás quedan iguales. El texto de la ERS que lo nombra está en [Cambios en la ERS](../requisitos/README.md). Completa la [ficha 0003](0003-modelo-de-datos.md).

## Contexto: qué necesitamos

El menú muestra cada precio en dólares y en bolívares. Hasta ahora, un administrador tenía que escribir la tasa todos los días. El día que se le olvidaba, los bolívares salían con una tasa vieja.

Es como la pizarra de precios del restaurante: si alguien tiene que acordarse de borrarla y escribirla cada mañana, algún día va a amanecer con los precios de ayer.

## Decisión

1. **El servidor la busca solo, una vez al día.** La pide la primera visita del día que necesita bolívares: un menú, el panel del dueño o el del administrador. Después queda guardada, y las demás visitas de ese día no preguntan nada.
2. **La fuente es DolarApi** (`https://ve.dolarapi.com/v1/dolares/oficial`), un servicio gratis y sin clave que repite la tasa oficial del Banco Central de Venezuela.
3. **Nadie espera más de dos segundos por ella.** La pregunta la hace un ayudante aparte (un **hilo**, un trabajador que va en paralelo). Si tarda, la persona ve el menú con la última tasa, y la respuesta sirve para la visita siguiente.
4. **Cada tasa guarda su origen,** en la columna nueva `origen`: `BCV` si la trajo el servidor, o `MANUAL` si la escribió el administrador. Por eso `registrada_por` ahora puede ir vacía: una tasa automática no la registró ninguna persona.
5. **La manual gana.** Si el administrador registra una, reemplaza a la automática de ese día, y la automática no la vuelve a pisar. Al día siguiente se busca de nuevo.
6. **Si la fuente falla, sirve la última guardada,** y el menú muestra su fecha. El servidor espera 15 minutos antes de preguntar otra vez.
7. **El menú dice de dónde salió:** «Tasa BCV del 2 de enero de 2027» o «Tasa registrada por el equipo el 31 de diciembre de 2026».

El código está en `backend/restaurantes/tasa.py`.

## Qué se revisa antes de creerle

Lo que llega de afuera se revisa igual que lo que escribe una persona:

- que sea el dólar **oficial**, no el paralelo;
- que el valor sea un número mayor que cero;
- que su fecha sirva: una de hace más de diez días quiere decir que la fuente dejó de ponerse al día, y una de mañana todavía no rige.

Además, PostgreSQL rechaza una tasa manual sin persona y una automática con ella.

## ¿Qué fecha lleva un sábado?

El BCV no publica sábados, domingos ni feriados: esos días rige la última. El 1 de enero de 2027, por ejemplo, regía la del 30 de diciembre, Bs 950,65. La app guarda **el día en que se usa**: «Tasa BCV del 1 de enero» significa «la que rige ese día», aunque el BCV la haya publicado antes.

## Por qué, y qué descartamos

| Opción | Por qué sí o por qué no |
|---|---|
| **Con la primera visita del día** (elegida) | Render apaga el servidor gratis cuando nadie entra. Un reloj programado para las 6 a. m. no sonaría, porque el servidor estaría dormido |
| Una tarea programada aparte | Obliga a pagar o a sumar otro servicio que también puede fallar |
| **DolarApi** (elegida) | Contesta en JSON, gratis y sin clave. No hay ningún secreto que cuidar |
| Leer la página del BCV | No tiene una API pública. Habría que buscar el número dentro de la página, y cualquier cambio de diseño lo rompería |
| Pedirla desde el teléfono | Cada persona podría ver una tasa distinta. Además, la única puerta a los datos es Django |
| Guardar más decimales | El BCV publica cuatro (950,6469) y la columna guarda dos (950,65). En un plato de $10 son tres céntimos de bolívar. No justifica cambiar otra columna ya entregada |

## Consecuencias

**Lo bueno**

- El administrador ya no tiene que acordarse, y puede corregir cuando haga falta.
- El historial dice qué tasa se usó cada día y de dónde salió.

**Lo que hay que cuidar**

- DolarApi **no es el BCV**: es un servicio independiente que copia su tasa. Si algún día se equivoca o cierra, el administrador la registra a mano.
- Las tasas que ya estaban guardadas quedaron como manuales, porque las registró una persona.
- Las pruebas no salen a internet: usan una respuesta igual a la que dio DolarApi el 1 de enero de 2027.
