# Plan de las fases 0 a 8

**Meta:** todo funcionando y publicado el **4 de enero de 2027**.

- 5 de enero: Entrega 4 (pantallas), con la app ya funcionando.
- 6 de enero: Entrega 5 (backend, frontend y base de datos).
- 7 de enero: presentación final ante el jurado.

**Alcance:** los 25 requisitos funcionales. Primero los 15 Must (imprescindibles), luego los 7 Should (importantes) y al final los 3 Could (deseables).

## Avance

| Fase | Qué deja listo | Fechas | Estado |
|---|---|---|---|
| **0 · Preparar el terreno** | Cuentas, tablero, tokens y este repositorio con sus reglas | 25 dic | Terminada |
| **1 · Diseño de pantallas** | Prototipo en React con datos de ejemplo y vista previa en Netlify | 25 y 26 dic | Terminada |
| **2 · Base de datos y modelos** | Tablas de las Figuras 22 a 24 en Supabase y backend publicado en Render | 26 y 27 dic | Terminada |
| **3 · API REST** | La ventanilla completa: los datos y las reglas de los 25 RF | 26 al 31 dic | Terminada |
| **4 · Frontend PWA** | Pantallas conectadas con la API y app instalable | 31 dic | Terminada |
| **5 · Participación y gestión** | Paneles del dueño y del administrador, y moderación | 31 dic | Terminada |
| **6 · Pruebas** | Pruebas, matriz de trazabilidad y correcciones | 31 dic al 2 ene | En progreso |
| **7 · Publicación** | Publicación final con datos reales y código QR | 31 dic al 3 ene | En progreso |
| **8 · Presentación final** | Entregas 4 y 5, guía de defensa, ensayo y presentación | 4 al 7 ene | Pendiente |

La **matriz de trazabilidad** es una tabla que une cada requisito con la figura de donde viene y la prueba que lo comprueba. Está en [docs/pruebas](../pruebas/README.md).

## Requisitos por fase

| Fase | Requisitos |
|---|---|
| 0 | RNF-10 (código ordenado por capas y módulos) |
| 1 | Pantallas de los 25 RF; RNF-01, RNF-02 y RNF-12 |
| 2 | Tablas que necesitan los 25 RF; RNF-11 |
| 3 | RF-01 a RF-25, en tres hilos. Además, RN-01 a RN-07, RNF-06 y RNF-08 |
| 4 | Restaurantes: RF-01 a RF-09. Cuenta, reseñas y saludo: RF-10 a RF-14 y RF-25. Recetas: RF-15 a RF-18. Además, RNF-03 y RNF-07 |
| 5 | Dueño: RF-19 a RF-21. Administrador: RF-22 a RF-24 |
| 6 | Los 25 RF, los 12 RNF y las 7 RN |
| 7 | RNF-04, RNF-05, RNF-06 y RNF-09, comprobados en la nube |

## Calendario

| Día | Qué se hace |
|---|---|
| Vie 25 dic | Fase 0: estructura del repositorio. Arranque de la Fase 1 |
| Sáb 26 | Fase 1: revisión y ajustes, con vista previa en Netlify. Arranque de la Fase 2 (reanudar Supabase) |
| Dom 27 | Fase 2: modelos y tablas, backend publicado en Render. Fase 3: RF-01 a RF-09 |
| Jue 31 | Fase 3: RF-10 a RF-25. Fase 4: restaurantes, cuenta, reseñas y recetas conectadas; app instalable. Fases 5 y 6, adelantadas: paneles, moderación y recorridos completos |
| Vie 1 ene | Descanso |
| Sáb 2 | Lo que falta comprobar: probar con personas e instalar en Android y en computadora |
| Dom 3 | Fotos propias, revisión de las recetas y últimas correcciones |
| Lun 4 | App lista. Pantallas en Figma y documento de la Entrega 4 |
| Mar 5 | Entrega 4. Documento de la Entrega 5 |
| Mié 6 | Entrega 5. Guía de defensa y ensayo |
| Jue 7 | Presentación final. Abrir la app 30 minutos antes, para despertar Render |

## Pantallas por hilo (Fase 1)

Las 16 pantallas del mapa de la Figura 20 y los 25 RF se reparten así:

| Hilo | Pantallas | Requisitos |
|---|---|---|
| **2 · Inicio y Restaurantes** | Inicio, Top de lugares, Resultados de búsqueda, Perfil del restaurante, Menú y precios, Reseñas, Cómo llegar | RF-01 a RF-09 y RF-25 |
| **3 · Recetas, Cuenta y Gestión** | Buscador de recetas, Buscar por ingredientes, Detalle de la receta, Crear mi versión, Iniciar sesión o registrarse, Mi cuenta, Favoritos y recetas guardadas, Panel del dueño, Panel del administrador | RF-10 y RF-14 a RF-24 |
| **3**, dentro de pantallas del Hilo 2 | Confirmar visita (en Cómo llegar), dejar reseña y reportar (en Reseñas) | RF-11 a RF-13 |

## Datos agregados en la Fase 2

La ERS pide datos que las tablas de la Figura 22 no tenían dónde guardar. Jhonny lo decidió el 25 de diciembre de 2026: el campo `telefono` y las tablas `foto_restaurante`, `horario_restaurante`, `tasa_cambio` y `reclamo_restaurante`. El detalle y el porqué están en la [ficha 0003](../decisiones/0003-modelo-de-datos.md), y las figuras al día, en [docs/diagramas](../diagramas/README.md).

## Hilos de la Fase 2

| Hilo | Qué deja listo |
|---|---|
| **4 · Modelos y tablas** | Django, las 22 tablas, los datos de la demo y las Figuras 5, 11 y 22 al día |
| **5 · Backend publicado** | Django en Render, conectado a Supabase, y las fotos en Cloudinary |

## Hilos de la Fase 3

Empezó el 26 de diciembre, un día antes de lo previsto. Cada hilo espera a que el anterior esté unido.

| Hilo | Qué deja listo | Requisitos | Estado |
|---|---|---|---|
| **6 · API de restaurantes** | Buscar, filtrar, Top, perfil, menú en $ y Bs, reseñas y distancia. Permiso para Netlify (CORS) | RF-01 a RF-09 | Terminado |
| **7 · API de cuenta, reseñas y recetas** | Registro, inicio de sesión con token, visitas, reseñas, reportes, favoritos y recetas | RF-10 a RF-18 | Terminado |
| **8 · API de gestión** | Lo del dueño y el administrador, y el saludo regional | RF-19 a RF-25 | Terminado |

Las direcciones de la API están en el [README del backend](../../backend/README.md#la-ventanilla-la-api-rest).

## Hilos de las Fases 4 a 7

Jhonny aprobó los tres en cadena y su calendario el 31 de diciembre de 2026. Los hilos 10 y 11 estaban previstos para el 2 de enero y se adelantaron.

| Hilo | Qué deja listo | Requisitos | Fecha | Estado |
|---|---|---|---|---|
| **9 · Conectar la app con la API** | Restaurantes, cuenta, reseñas y recetas con datos de verdad. App instalable y aviso «Despertando el servidor…» | RF-01 a RF-18 y RF-25; RNF-03 y RNF-07 | 31 dic | Terminado |
| **10 · Conectar los paneles de gestión** | Paneles del dueño y del administrador, con fotos y moderación | RF-19 a RF-24; RNF-06 | 31 dic | Terminado |
| **11 · Probar y publicar** | Recorridos completos, tabla de requisitos y pruebas, aviso «Actualizar», repaso de textos, tipos de comida en el Inicio, capturas para la Entrega 4 y QR | Los 25 RF y los 12 RNF | 31 dic | Terminado |
| **12 · Restaurantes en el Inicio** | Todos los locales al abrir la app, con «Todos», «Top» y tipos de comida, y los mismos botones en Recetas. Lo pidió Jhonny el 31 de diciembre | RF-02 a RF-04, RF-15; RNF-01 | 31 dic | Terminado |
| **13 · Ajustes de experiencia de uso** | Un orden fijo para los tipos de comida, el buscador y los tipos fijos al bajar en Inicio, Restaurantes y Recetas, y el aviso «Sabor Express se actualizó ✓». Lo pidió Jhonny el 31 de diciembre | RF-01, RF-02, RF-15; RNF-01, RNF-02 | 31 dic | Terminado |
| **14 · Aviso de actualizada, abajo** | En el teléfono, «Sabor Express se actualizó ✓» sale encima de la barra de secciones y no tapa el buscador fijo. Lo pidió Jhonny el 31 de diciembre | RNF-01, RNF-02 | 31 dic | En revisión |

## Hilos después de publicar

| Hilo | Qué deja listo | Requisitos | Fecha | Estado |
|---|---|---|---|---|
| **15 · Tasa, ubicación y saludo** | La tasa del BCV llega sola cada día, el Inicio ofrece usar la ubicación y el saludo cambia según el estado de quien no tiene cuenta. Lo pidió Jhonny el 1 de enero | RF-06, RF-08, RF-24, RF-25; RNF-07, RNF-12 | 1 ene | En revisión |

## Fase futura (no se programa ahora)

Carrito, pedidos, delivery, notificaciones y pagos. El [diagrama de la extensión futura](../diagramas/extension-futura.png) muestra cómo entrarían en la base de datos.

## Cómo se mantiene al día

Cada hilo actualiza la columna **Estado** en su propio pull request: Pendiente, En progreso, En revisión o Terminada.
