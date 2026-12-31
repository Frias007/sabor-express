# 0006 · Un dueño no puede reseñar su propio local

- **Fecha:** 31 de diciembre de 2026. Lo decidió Jhonny.
- **Estado:** aceptada al unir el pull request del Hilo 8 (API de gestión).
- **Figuras:** 1 y 4 (el dueño hereda del usuario registrado) y 8 (dejar una reseña). Ninguna cambia.

## Contexto: qué faltaba definir

En la Figura 1, el dueño hereda todo lo que hace un usuario registrado, y eso incluye dejar reseñas (RF-12). La ERS no dice qué pasa cuando el local es suyo. Hasta el Hilo 7 se podía: un dueño podía darse cinco estrellas.

Sabor Express promete lo contrario: decidir con la opinión de la comunidad y no con lo que cada negocio dice de sí mismo.

## Decisión

1. **Un dueño no puede reseñar su propio local.** La API responde `403` con el mensaje «No puedes reseñar tu propio local.».
2. **En los demás locales opina como cualquiera.** Sigue siendo un usuario registrado.
3. **Si alguien reseñó un local y después pasa a ser su dueño**, esa reseña deja de verse y de contar en la nota. No se borra: si el local cambia de dueño, vuelve.

El punto 3 lo agregó Claude para cerrar un atajo: ponerse cinco estrellas primero y reclamar el local después.

## Por qué y qué descartamos

| Opción | Por qué sí o por qué no |
|---|---|
| **Prohibirlo en Django** (elegida) | La regla se cumple aunque alguien use la API sin la app |
| Solo esconder el botón en la pantalla | Lo que está en el navegador se puede cambiar: no protege nada |
| Permitirla con una etiqueta «Dueño» | Seguiría sumando a la nota, que es lo que se quiere cuidar |
| Pasar a Oculta la reseña anterior | Oculta significa «falsa u ofensiva» (Figura 16) y no tiene regreso. Aquí nadie hizo nada malo |
| Borrarla | Se pierde sin remedio, y el local puede cambiar de dueño |

## Consecuencias

**Lo bueno**

- La nota de un local viene solo de otras personas.
- No cambia ninguna tabla: la regla compara quién escribió la reseña con `restaurante.dueno_id`.

**Lo que hay que cuidar**

- Alguien puede abrir otra cuenta con otro correo. Para eso están los reportes y la moderación (RF-13 y RF-23).
- El perfil del local ahora trae `es_mio`. En la Fase 4, la app lo usa para no ofrecerle ese botón al dueño.
