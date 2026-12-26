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
| **1 · Diseño de pantallas** | Prototipo en React con datos de ejemplo y vista previa en Netlify | 25 y 26 dic | En progreso: Hilo 2 terminado, Hilo 3 en revisión |
| **2 · Base de datos y modelos** | Tablas de las Figuras 22 a 24 en Supabase y backend publicado en Render | 26 y 27 dic | Pendiente |
| **3 · API REST** | La ventanilla completa: los datos y las reglas de los 25 RF | 27 al 29 dic | Pendiente |
| **4 · Frontend PWA** | Pantallas conectadas con la API y app instalable | 29 y 30 dic | Pendiente |
| **5 · Participación y gestión** | Paneles del dueño y del administrador, y moderación | 31 dic | Pendiente |
| **6 · Pruebas** | Pruebas, matriz de trazabilidad y correcciones | 2 ene | Pendiente |
| **7 · Publicación** | Publicación final con datos reales y código QR | 3 ene | Pendiente |
| **8 · Presentación final** | Entregas 4 y 5, guía de defensa, ensayo y presentación | 4 al 7 ene | Pendiente |

La **matriz de trazabilidad** es una tabla que une cada requisito con la figura de donde viene y la prueba que lo comprueba.

## Requisitos por fase

| Fase | Requisitos |
|---|---|
| 0 | RNF-10 (código ordenado por capas y módulos) |
| 1 | Pantallas de los 25 RF; RNF-01, RNF-02 y RNF-12 |
| 2 | Tablas que necesitan los 25 RF; RNF-11 |
| 3 | 27 dic: RF-01 a RF-09. 28 dic: RF-10 a RF-18. 29 dic: RF-19 a RF-25. Además, RN-01 a RN-07, RNF-06 y RNF-08 |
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
| Lun 28 | Fase 3: RF-10 a RF-18 |
| Mar 29 | Fase 3: RF-19 a RF-25. Fase 4: búsqueda, perfil y cómo llegar conectados |
| Mié 30 | Fase 4: cuenta, reseñas y recetas conectadas; app instalable |
| Jue 31 | Fase 5: paneles y moderación (día corto) |
| Vie 1 ene | Descanso |
| Sáb 2 | Fase 6: pruebas, matriz de trazabilidad y correcciones |
| Dom 3 | Fase 7: publicación final con datos reales y QR |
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

## Decidido para la Fase 2

La ERS pide datos que las tablas de la Figura 22 no tenían dónde guardar. Jhonny lo decidió el 25 de diciembre de 2026. Las pantallas de la Fase 1 ya los muestran así:

| Dato | Dónde se guarda | Requisito |
|---|---|---|
| Teléfono público del local | Campo `telefono` en `restaurante` | RF-05 y RF-20 |
| Fotos | Tabla `foto_restaurante`: restaurante, url de Cloudinary, orden | RF-05 y RF-20 |
| Horario | Tabla `horario_restaurante`: restaurante, día, abre, cierra. Reemplaza al campo `horario` y funciona si el local cierra después de medianoche | RF-02, RF-05 y RF-20 |
| Tasa del día | Tabla `tasa_cambio`: fecha, valor en Bs, registrada por | RF-06 |

- El administrador registra la tasa dentro de «Gestionar contenido» (RF-24). Esa parte se hace con prioridad Must, porque RF-06 es Must.
- En la Fase 2 se actualizan a la vez el código, las Figuras 5, 11 y 22, y la ficha 0003.

## Por decidir en la Fase 2

- **Reclamos de locales (RF-19).** El dueño puede registrar un local nuevo o reclamar uno que ya aparece en la app. El registro nuevo cabe en `restaurante` (estado Pendiente y su dueño). El reclamo no: la Figura 22 no tiene dónde guardar quién reclama un local que ya está publicado mientras el administrador lo revisa. La propuesta es una tabla `reclamo_restaurante` (restaurante, usuario, fecha, estado). El prototipo ya funciona así con datos de ejemplo.

## Fase futura (no se programa ahora)

Carrito, pedidos, delivery, notificaciones y pagos.

## Cómo se mantiene al día

Cada hilo actualiza la columna **Estado** en su propio pull request: Pendiente, En progreso, En revisión o Terminada.
