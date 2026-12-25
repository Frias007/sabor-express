# Reglas del equipo

## Las cuatro reglas

| Regla | En palabras sencillas | Ejemplo |
|---|---|---|
| **Ramas** | Cada tarea se hace en su propia rama, una copia aparte de `main`. Es como preparar un plato nuevo en una mesa aparte, sin tocar los que ya se sirven. | El hilo de la búsqueda trabaja en su rama, y `main` no cambia mientras tanto. |
| **Pull request (PR)** | Es la solicitud para unir la rama a `main`. Muestra qué cambió, línea por línea, y permite comentar y aprobar. Es probar el plato antes de servirlo. | El PR n.º 1 trae la estructura de carpetas; Jhonny lo revisa y lo une. |
| **.env** | Es el archivo donde vivirían las claves. Nunca se sube: `.gitignore` lo bloquea. En el repositorio solo va `.env.example`, con los nombres de las claves y sin sus valores. | `.env.example` dice `DATABASE_URL=`, vacío. El valor real se escribe en Render. |
| **Definición de Terminado** | Algo está terminado cuando está en GitHub, sus pruebas pasan, Jhonny lo revisó y aprobó (otro integrante, si se suman) y, cuando ya se publique, funciona en la nube. | Un PR sin revisión no está terminado, aunque el código funcione. |

## La regla de oro de las claves

Una clave es como la llave de la despensa: se guarda en el llavero, no se pega en la puerta.

- Toda contraseña, código o clave va solo a la nota bloqueada o al gestor de contraseñas.
- Nunca en GitHub, en Trello, por WhatsApp ni en el chat con Claude.
- Si un servicio necesita una clave, se escribe directamente en la configuración de ese servicio.
- Si una clave se sube por error, borrarla no basta, porque queda en la historia. Hay que cambiarla por una nueva en el servicio.

Tampoco se suben cédulas, teléfonos personales ni los PDF de las entregas, porque el repositorio es público.

## Cómo revisar un pull request desde el navegador

1. En el repositorio, abre la pestaña **Pull requests** y entra al PR.
2. Lee la descripción: dice qué cambia, por qué, cómo probarlo y qué requisitos cubre.
3. Abre **Files changed**. Lo verde se agrega y lo rojo se quita. Para preguntar por una línea, pasa el mouse por encima y pulsa **+**.
4. Si todo está bien, deja un comentario corto en **Conversation**, por ejemplo «Revisado por Jhonny: OK». Queda como evidencia de la revisión.
5. Si el PR es un borrador, pulsa **Ready for review**. Luego pulsa **Squash and merge** y **Confirm**.
6. En Trello, mueve la tarjeta a **Terminado**.

## Quién aprueba

Por ahora trabaja Jhonny con Claude: Claude propone y programa, y Jhonny revisa y une. La regla «Proteger main» de GitHub exige un pull request, con 0 aprobaciones, porque GitHub no deja que una persona apruebe el suyo. Si Carlos Laguna y Carlos Azuaje se suman a revisar, la regla pasa a 1 aprobación.
