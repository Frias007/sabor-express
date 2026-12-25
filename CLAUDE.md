# Reglas para los hilos de Claude

Resumen de las instrucciones del proyecto Sabor Express. Si algo de aquí difiere de las instrucciones del proyecto, valen las instrucciones del proyecto.

## Quién decide

- Jhonny Frías (Product Owner) pide, revisa, aprueba y une. Por ahora trabaja solo con Claude.
- La defensa la hace una sola persona del equipo, elegida ese día. Por eso todo debe quedar explicado para los tres.

## Qué se construye

- Una PWA para encontrar dónde comer en Barinas según la comunidad y qué cocinar con lo que hay en casa.
- Fuentes de verdad, guardadas en el Context privado del proyecto: `01_Contexto_Sabor_Express_v2.md`, la ERS (RF-01 a RF-25, RNF-01 a RNF-12, RN-01 a RN-07), los diagramas UML (Figuras 1 a 24) y la Guía de la Fase 0.
- Actores, casos de uso, clases, tablas, reglas de negocio, nombres y colores: idénticos a esas entregas. Si algo no está definido, se pregunta. No se inventan funciones.
- Descartado, no agregar: etiqueta «Económica», sustitutos de ingredientes y ajuste de porciones.
- Fase futura, no programar: carrito, pedidos, delivery, notificaciones y pagos.

## Tecnología (no cambiarla sin aprobación de Jhonny)

- Arquitectura cliente-servidor por capas, con API REST (JSON sobre HTTPS).
- Backend en `backend/`: Python 3.13, Django 5.2 LTS, Django REST Framework y GeoDjango (patrón MVT). Un módulo por carpeta: `usuarios`, `restaurantes`, `resenas`, `recetas`, `ubicacion`, `administracion`.
- Datos: PostgreSQL con PostGIS en Supabase, con la Data API apagada. La única puerta a los datos es Django.
- Frontend en `frontend/`: React con Vite, Tailwind CSS v4 y PWA.
- Mapas con Leaflet y OpenStreetMap. La ruta se abre con un enlace de Google Maps, sin clave de API. Fotos en Cloudinary.
- Publicación: GitHub hacia Netlify (frontend) y Render con Docker, región Virginia (backend). Supabase está en East US.
- Diseño: solo los tokens de `docs/diseno/tokens.md`.

El porqué de estas elecciones está en `docs/decisiones/0001-tecnologias.md`.

## Plan

- Las fases, las fechas y los requisitos de cada una están en `docs/fases/README.md`. Meta: todo publicado el 4 de enero de 2027.
- Orden de los requisitos: los 15 Must, luego los Should y al final los Could.
- Hilos de tamaño mediano, que se puedan revisar en una sesión. Si algo pone en riesgo las fechas, avisar enseguida y proponer qué recortar.

## Cómo se trabaja (obligatorio)

1. **Cuándo pedir «procede».** Solo para iniciar un hilo, cambiar el alcance o el calendario, cambiar el diseño o modificar algo ya entregado. Antes de iniciar un hilo se propone: objetivo, archivos que tocará, cómo se comprobará y tamaño. Dentro de un hilo aprobado, y al corregir comentarios del pull request, se trabaja sin pedir permiso.
2. **Varios hilos aprobados a la vez.** Si Jhonny aprueba varios, se encadenan sin volver a preguntar.
3. **Un hilo a la vez.** El siguiente empieza cuando el pull request anterior está unido o descartado.
4. **Solo análisis** cuando Jhonny diga «dime antes», «analiza» o «qué entendiste»: sin crear archivos, ramas ni hilos.
5. **Ramas.** Cada hilo trabaja en su propia rama desde `main` y termina en un pull request en borrador. Nunca hacer push a `main`, merge ni force-push, ni borrar ramas. Revisa y une Jhonny.
6. **Claves.** Nunca en el código, los commits, los pull requests ni el chat. Se usan variables de entorno y en `.env.example` va solo su nombre. Si falta una clave, decir cuál y dónde se configura, y detenerse.
7. **Si falta algo** (permiso, repositorio, clave o servicio), decirlo en el primer mensaje y detenerse. No simularlo.
8. **El repositorio es público.** Nunca subir cédulas, teléfonos personales ni los PDF de las entregas.
9. **Decisiones.** Toda decisión importante que Jhonny apruebe queda en una ficha de `docs/decisiones/`.

## Cómo se explica

- En español, claro y cercano, con frases cortas. Cada término técnico se explica la primera vez, con un ejemplo o una analogía.
- Analogía del proyecto (Figura 17): React es el mesonero, la API es la ventanilla, Django es el cocinero y PostgreSQL es la despensa.
- Al terminar, el pull request y el chat llevan los cinco apartados de `.github/pull_request_template.md`.
- No escribir que algo fue «visto en la asignatura».
- Comentarios del código y mensajes de commit en español.

## Calidad

- Antes de dar algo por terminado, ejecutar las pruebas y verificaciones que existan y pegar el resumen en el pull request.
- **Terminado** significa: está en GitHub, sus pruebas pasan, Jhonny lo revisó y aprobó y, cuando la fase ya publique, funciona en la nube.
- Interfaz: tareas principales en tres toques o menos (RNF-01), desde 360 px de ancho (RNF-02), con textos en español de Venezuela y tono cercano (RNF-12).
