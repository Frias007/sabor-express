# 0010 · La app avisa cuando hay una versión nueva

- **Fecha:** 31 de diciembre de 2026. Jhonny pidió un aviso con un botón «Actualizar» que ponga la app al día con un toque.
- **Estado:** aceptada al unir el pull request del Hilo 11 (probar y publicar). Ampliada en el Hilo 13 con [«Sabor Express se actualizó ✓»](#ampliación-sabor-express-se-actualizó-).
- **Figuras:** 19 (componentes) y 21 (despliegue). Ninguna cambia.

## Contexto: qué necesitamos

Quien cierra la app y la abre otra vez ya recibe la última versión ([ficha 0009](0009-esperar-al-servidor-e-instalar.md)). El que se queda atrás es quien la deja abierta de fondo, algo muy común en el teléfono. Es como tener en la mano el menú de ayer.

Además, al probar apareció un problema: con la app abierta desde antes, un panel podía quedar **en blanco**. Pedía un archivo que la versión nueva ya había reemplazado.

## Decisión

1. **Revisar.** Cuando la persona vuelve a la app, y cada 15 minutos si la deja abierta, la app mira la página publicada. Vite le cambia el nombre a cada archivo que cambia por dentro: si hay nombres distintos, hay una versión nueva.
2. **Avisar.** Arriba aparece **«Hay una versión nueva»** con el botón **«Actualizar»**.
3. **Actualizar solo si la persona lo toca.** Alguien puede estar escribiendo una reseña, y recargar la borraría. Por eso el aviso también dice «Si estás escribiendo algo, guárdalo antes».
4. **Rescatar una pantalla en blanco.** Si falta un archivo viejo, la app recarga sola, una vez por minuto como máximo para no quedarse dando vueltas.

El código está en `frontend/src/lib/version.js` y `frontend/src/componentes/AvisoDeVersion.jsx`.

## Por qué, y qué descartamos

- **Notificaciones del teléfono (push):** son de la fase futura, y esto no las necesita. Es un aviso dentro de la app.
- **Que el service worker espere al botón:** es lo más común, pero el nuestro (`sw.js`) casi nunca cambia. Lo que cambia es la app, así que el aviso no saldría.
- **Un número de versión escrito a mano:** a alguien se le olvidaría subirlo.
- **Actualizar sola:** podría borrar lo que la persona está escribiendo.

## Consecuencias

- Cada unión que cambie `frontend/` hace aparecer el aviso en las apps abiertas. Uno que solo cambie `docs/` o `backend/`, no.
- Revisar cuesta muy poco: es una página de menos de 3 KB.
- La versión anterior a esta no sabe avisar. Una app instalada antes hay que cerrarla y abrirla una vez.

## Ampliación: «Sabor Express se actualizó ✓»

Jhonny la pidió el 31 de diciembre de 2026. Faltaba cerrar la conversación: la persona tocaba «Actualizar», la pantalla recargaba y nada le decía si había funcionado. Y si el iPhone cerraba la app de fondo, la versión nueva llegaba sin que nadie se enterara.

| Situación | Qué sale |
|---|---|
| La versión llega con la app abierta | «Hay una versión nueva», con «Actualizar». Igual que antes |
| Se tocó «Actualizar» y la app recargó | «Sabor Express se actualizó ✓», una vez |
| La app se cerró y abrió ya en la versión nueva | «Sabor Express se actualizó ✓», una vez |
| Primera visita, o la misma versión de ayer | Nada |

**Cómo lo sabe.** La app anota en el teléfono qué versiones ha abierto, como un mesonero que recuerda qué menú te mostró la última vez. Si la de hoy no está en la lista y la lista no está vacía, es una actualización. Una lista vacía es alguien nuevo. No se guarda nada de la persona.

**Cómo se comporta.**

- Se quita solo a los 7 segundos o con la ×. Si alguien está sobre el aviso, espera.
- Va por encima, sin empujar la pantalla, para que nadie falle un toque.
- En el teléfono sale abajo, encima de la barra de secciones y sin tapar sus botones. En la tableta también va abajo. Al principio salía arriba, pero tapaba parte del buscador fijo ([ficha 0013](0013-barra-fija-al-bajar.md)) si la persona bajaba apenas abría la app. Lo vio Jhonny. En la computadora sale debajo del encabezado.
- El lector de pantalla lo anuncia sin interrumpir (`role="status"`, WCAG 4.1.3).

**Qué descartamos.** Anotar solo «se tocó Actualizar» era más simple, pero no cubría el caso del iPhone.

**Lo que hay que saber.** La primera vez que llegue esta mejora no saldrá el aviso, porque las versiones de antes no anotaban nada. Saldrá desde la siguiente.

**De paso, un arreglo.** Sin internet, la app podía abrir la versión anterior aunque ya tuviera guardada la última. Ahora abre la última.

El código está en `anotarVersion` (`frontend/src/lib/version.js`) y en `frontend/src/componentes/AvisoDeActualizada.jsx`.
