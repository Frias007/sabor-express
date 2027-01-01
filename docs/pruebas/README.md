# Requisitos y pruebas

Una fila por cada requisito de la ERS: qué pide, cómo se probó y qué resultado dio. En la ERS esto se llama **trazabilidad**: poder seguir cada requisito desde lo que se pidió hasta la prueba que lo comprueba.

**Fecha:** 1 de enero de 2027.

## Resumen

| Grupo | Cumple | En parte | No cumple |
|---|---|---|---|
| 25 requisitos funcionales (RF) | 25 | 0 | 0 |
| 12 requisitos no funcionales (RNF) | 9 | 3 | 0 |
| 7 reglas de negocio (RN) | 7 | 0 | 0 |

**En parte** quiere decir que lo probado salió bien, pero falta una comprobación que no se puede hacer desde la nube. Están en [Lo que falta comprobar](#lo-que-falta-comprobar).

## Quién probó qué

- **Claude**, desde la nube, con tres herramientas:
  - **Pruebas automáticas:** programas que revisan el código solos, como un catador que prueba cada plato antes de servirlo. Son 254 en el backend y 126 en el frontend. Todas pasan.
  - **Recorrido:** un navegador manejado por un programa que toca los botones como una persona. Son 52 pasos por los 25 RF, a 360 px de ancho. La tasa automática, la ubicación y el saludo tienen además su propio recorrido de 20 comprobaciones. Se hizo sobre una copia de la app y de la base, para no llenar de pruebas la app publicada.
  - **Medición de la app publicada:** solo mirar y tomar tiempos, sin guardar nada.
- **Jhonny**, en su iPhone, con la app publicada o su vista previa. La columna «Jhonny» dice qué comprobó. Si está vacía, esa fila la probó solo Claude.

## Requisitos funcionales

Todas las filas tienen además pruebas automáticas de la API, en `backend/`.

| Código | Qué pide | Prioridad | Cómo se probó | Resultado | Jhonny |
|---|---|---|---|---|---|
| **RF-01** | Buscar restaurantes por nombre, plato o tipo de comida | Must | Se buscó «pizza», «cachama» (un plato) y «arepa» (un tipo de comida). Con «sushi», que no hay, la app lo explica | Cumple |  |
| **RF-02** | Filtrar por categoría, abierto ahora, distancia, precio y delivery | Should | Se aplicó cada filtro por separado y varios juntos, y se quitaron todos. En Inicio y en Restaurantes, cada tipo de comida cambia la lista ahí mismo y salen los locales que lo venden | Cumple | Tipos de comida en la app publicada |
| **RF-03** | Ordenar por valoración ponderada y por distancia | Must | Se comparó el orden de la lista con las notas y los kilómetros. En el Inicio, «Todos» sale en el mismo orden. La API comprueba la fórmula del promedio bayesiano | Cumple |  |
| **RF-04** | Ver los resultados en lista o cuadrícula, y el Top de lugares | Should | Se cambió entre lista y cuadrícula. El Top muestra solo locales con reseñas, del mejor al último, igual en su pantalla y en el Inicio | Cumple |  |
| **RF-05** | Ver el perfil: fotos, descripción, dirección, horario, teléfono y si está abierto | Must | Se abrió un perfil completo. La API prueba abierto y cerrado a distintas horas, también de madrugada | Cumple | Fotos en la app publicada |
| **RF-06** | Ver el menú con precios en dólares y en bolívares | Must | Se comprobó la cuenta: $4,50 con la tasa de Bs 500 son Bs 2.250,00. Al cambiar la tasa, cambian los bolívares. La tasa del BCV llega sola con la primera visita del día: se probó con la fuente lenta, caída y con datos malos, y el menú dice de dónde salió y de qué día es | Cumple |  |
| **RF-07** | Ver la valoración y las reseñas | Must | Se comparó la nota con las reseñas que cuentan. Un local sin reseñas dice «Aún no hay reseñas» | Cumple |  |
| **RF-08** | Calcular y mostrar la distancia en kilómetros | Must | Se midió desde la Plaza Bolívar y desde una ubicación simulada. La API comprueba los kilómetros con PostGIS | Cumple | Mapa en la app publicada |
| **RF-09** | Con «Ir», elegir carro, moto o a pie y abrir la ruta en Google Maps | Must | Se revisó el enlace de cada medio: lleva las coordenadas del local. Moto abre la ruta de carro, porque Google no ofrece la de moto en Venezuela | Cumple |  |
| **RF-10** | Registrarse e iniciar sesión con correo y contraseña | Must | Se creó una cuenta, se cerró la sesión y se entró otra vez. Con una clave mala no entra | Cumple | La sesión sigue abierta al cerrar la app |
| **RF-11** | Confirmar la visita, solo con la sesión iniciada | Should | Sin cuenta, la app invita a entrar. Con cuenta, la visita queda guardada | Cumple | Visita confirmada desde el teléfono |
| **RF-12** | Valorar de 1 a 5 estrellas con un comentario, con «Visita verificada» si hay visita | Must | Se dejó una reseña sin visita (sale sin sello) y otra con visita (sale con sello) | Cumple | Sello «Visita verificada» |
| **RF-13** | Reportar comentarios falsos u ofensivos | Should | Se reportó una reseña con su motivo y llegó al panel del administrador | Cumple |  |
| **RF-14** | Guardar restaurantes favoritos | Could | Se guardó un local y apareció en «Favoritos y recetas guardadas» | Cumple |  |
| **RF-15** | Buscar recetas por nombre y categoría, primero las mejor valoradas | Must | Se buscó «pabellon», sin acento, y se filtró por categoría. Al bajar por la lista, el buscador y las categorías siguen a la vista | Cumple |  |
| **RF-16** | Buscar por ingredientes: con 2 faltantes o menos, primero las completas, y decir qué falta | Must | Con plátano, huevo y queso salen primero las dos tortillas completas; después, la torta («Te falta: leche») y los tequeños | Cumple |  |
| **RF-17** | Crear y publicar recetas, guardarlas, valorarlas y comentarlas | Should | Se publicó una receta nueva; se guardó y se valoró otra | Cumple |  |
| **RF-18** | Crear una versión propia sin modificar la original | Could | Se creó la versión y se comparó la original antes y después: quedó igual | Cumple |  |
| **RF-19** | Registrar o reclamar un restaurante, que queda Pendiente | Must | Se registró un local y se reclamó otro. El registrado no se ve hasta que lo aprueban | Cumple | Registro de un local |
| **RF-20** | Actualizar fotos, horario, dirección, menú y precios | Must | Se cambió cada dato y se miró el resultado como visitante. En la prueba, las fotos van a una carpeta en lugar de Cloudinary | Cumple | Foto en Cloudinary, punto en el mapa y horario |
| **RF-21** | Responder reseñas, una vez cada una, sin poder borrarlas | Should | Se respondió una reseña. No deja responder dos veces y no existe un botón ni una dirección para borrarla | Cumple |  |
| **RF-22** | Aprobar, rechazar o suspender restaurantes | Must | Se aprobó uno, se rechazó otro, y se suspendió y reactivó el primero | Cumple | Aprobó y suspendió un local |
| **RF-23** | Revisar los reportes y ocultar reseñas falsas u ofensivas | Must | Se revisó y ocultó una reseña: salió del perfil y la nota se calculó de nuevo | Cumple |  |
| **RF-24** | Gestionar categorías, recetas típicas y saludos regionales | Should | Se registró la tasa a mano y reemplazó a la automática de ese día. Se agregó una categoría, se marcó una receta típica y se cambió un saludo. Una categoría en uso no se deja quitar | Cumple |  |
| **RF-25** | Saludar según la región | Could | Sin cuenta, «¡Épale, llanero!». Con la ubicación en Maracaibo, el saludo de Zulia; al elegir Lara, el de Lara, también al volver a abrir. Un estado sin saludo recibe el de Barinas. Con una cuenta de Zulia, su saludo; al editarlo, le llegó el nuevo | Cumple |  |

## Requisitos no funcionales

| Código | Qué pide | Cómo se probó | Resultado | Límite de la prueba | Jhonny |
|---|---|---|---|---|---|
| **RNF-01** | Tareas principales en tres toques o menos, con textos claros | Se contaron los toques: buscar un restaurante, 2; ver su ruta, 2; buscar una receta, 3. Al bajar por la lista, el buscador y los tipos de comida siguen a la vista, y cambiar de tipo es un toque | En parte | **Falta** la prueba que pide la ERS, con personas que no conocen la app |  |
| **RNF-02** | Se ve y funciona desde 360 px y en computadoras | Se revisaron 11 pantallas a 360, 412, 768, 1024 y 1920 px, y los paneles a 360 y 1280: nada se sale del ancho. El recorrido completo se hizo a 360 px. La barra fija de Inicio, Restaurantes y Recetas se midió en seis tamaños, de 360 a 1920 px, y en cinco se recorrió con el teclado: nunca tapa lo enfocado | Cumple |  | La usa en su iPhone. En la app instalada, «Sabor Express se actualizó ✓» salió abajo, sin tapar el buscador ni los botones (31 dic) |
| **RNF-03** | Se instala en Android, iPhone y computadoras | El navegador revisó la app publicada y no puso ningún impedimento para instalarla. Abre sin internet y lo avisa | En parte | **Falta** instalarla en un Android y en una computadora reales | Instalada en su iPhone |
| **RNF-04** | Una búsqueda responde en 3 segundos o menos con conexión móvil | En la app publicada, con una conexión 4G lenta simulada, cinco veces: buscar «pizza», 0,3 s; por ingredientes, hasta 0,34 s; abrir la app, de 1,5 a 2,4 s | Cumple | Medido con el servidor despierto |  |
| **RNF-05** | Publicada en la nube y disponible las 24 horas | La app, la API y la base responden. Si el servidor gratis de Render se durmió, la app dice «Despertando el servidor…» y reintenta sola | En parte | **Falta** vigilarla un día completo. Tras 15 minutos sin visitas, la primera espera cerca de un minuto |  |
| **RNF-06** | HTTPS, contraseñas cifradas y cada actor en lo suyo | En la nube, todo viaja por HTTPS y lo privado responde «no autorizado» sin sesión. Las pruebas de la API recorren las direcciones de gestión con otros roles y comprueban que la contraseña se guarda cifrada (hash) | Cumple |  | Entró con sus dos cuentas: dueño y administrador |
| **RNF-07** | La ubicación, solo con permiso, para medir distancias y elegir el saludo | No se pide hasta tocar «Usar mi ubicación»; con el permiso ya dado, se usa sola y sin preguntar. Se envía redondeada a una cuadra, solo para medir, y no se guarda. El dueño puede usar la suya para marcar su local | Cumple | El saludo se calcula en el teléfono: para eso no se envía la ubicación ([ficha 0015](../decisiones/0015-ubicacion-y-saludo-del-visitante.md)). El texto de RNF-07 se puso al día el 1 de enero ([Cambios en la ERS](../requisitos/README.md)) |  |
| **RNF-08** | Rechaza datos inválidos | Pruebas de la API con 0 y 6 estrellas, precios negativos, horas que no existen, turnos que se cruzan y archivos que no son fotos. En la pantalla, dice qué corregir | Cumple |  |  |
| **RNF-09** | Funciona en Chrome, Edge, Firefox y Safari | Recorrido completo en Chromium 159 (la base de Chrome) y en Edge 155. Los 11 pasos principales en Firefox 153 y en WebKit, el motor de Safari | Cumple | No se probó en una Mac | Safari de su iPhone |
| **RNF-10** | Código por capas y módulos, en GitHub y con despliegue continuo | Se revisó que cada módulo de la Figura 19 tenga su carpeta. Cada unión a `main` publica sola en Netlify y en Render | Cumple |  | Revisó y unió cada pull request |
| **RNF-11** | Puede sumar otros estados y la fase futura sin cambiar la arquitectura | Una prueba compara la base con las Figuras 22 a 24. El administrador ya puede agregar estados con su saludo. La [extensión futura](../diagramas/extension-futura.png) suma tablas sin tocar las capas | Cumple | Es una revisión del modelo: la fase futura no está programada |  |
| **RNF-12** | Español de Venezuela, tono cercano y saludo por región | Se leyeron todos los textos de las pantallas y de los errores, y se corrigieron los que no coincidían. El tono y las palabras quedaron en [textos.md](../diseno/textos.md) | Cumple |  |  |

## Reglas de negocio

| Código | Regla | Cómo se probó | Resultado |
|---|---|---|---|
| **RN-01** | Confirmar una visita requiere la sesión iniciada | La API responde «no autorizado» y la app invita a entrar | Cumple |
| **RN-02** | «Visita verificada» solo con una visita confirmada | El sello lo decide Django: aunque alguien lo envíe a mano, no cuenta | Cumple |
| **RN-03** | El dueño responde, pero nunca borra | Se intentó borrar en todas las direcciones del panel | Cumple |
| **RN-04** | Una reseña oculta deja de contar | La nota y la cantidad se comparan antes y después de ocultarla | Cumple |
| **RN-05** | La receta original nunca cambia | Se compara antes y después de crear la versión | Cumple |
| **RN-06** | Un local Pendiente no es visible | No sale en la búsqueda, en el Top ni con el enlace directo | Cumple |
| **RN-07** | 2 faltantes o menos, sin contar sal, agua ni aceite | No aparecen como faltantes ni suben de puesto a una receta | Cumple |

## Lo que falta comprobar

| Requisito | Qué falta | Cómo hacerlo |
|---|---|---|
| RNF-01 | Prueba con personas que no conocen la app | Pedir a dos o tres personas que busquen una pizza, vean su ruta y busquen una receta, sin ayudarlas. Anotar los toques y dónde dudaron |
| RNF-03 | Instalarla en un Android y en una computadora | Seguir los pasos de [Cómo se instala](../../frontend/README.md#cómo-se-instala-rnf-03) y tomar una captura |
| RNF-05 | Vigilar el servicio un día completo | Abrir la app varias veces en un día y anotar la hora y si respondió |

## Lo que se encontró y se corrigió

| Qué pasaba | Cómo quedó |
|---|---|
| Si la app estaba abierta mientras se publicaba otra versión, una pantalla podía quedar en blanco | Recarga sola y abre bien. Además, avisa con el botón «Actualizar» ([ficha 0010](../decisiones/0010-aviso-de-version-nueva.md)) |
| En el iPhone, los botones de la barra no respondían en la mitad de abajo (lo vio Jhonny) | Quedan por encima de la zona que el iPhone usa para salir de la app. Jhonny lo confirmó en su teléfono |
| Los tipos de comida del Inicio no tenían los de Recetas (lo pidió Jhonny) | Están los diez, con íconos |
| En el Inicio solo se veían tres locales, y sus tipos de comida no se parecían a los de Recetas (lo pidió Jhonny) | Se ven todos al entrar, con «Todos», «Top» y los tipos de comida en los mismos botones que Recetas ([ficha 0011](../decisiones/0011-restaurantes-en-el-inicio.md)) |
| Para cambiar de tipo de comida había que subir hasta arriba (lo pidió Jhonny) | El buscador y los tipos de comida se quedan fijos al bajar, en Inicio, Restaurantes y Recetas ([ficha 0013](../decisiones/0013-barra-fija-al-bajar.md)) |
| Después de «Actualizar», nada decía si había funcionado (lo pidió Jhonny) | Sale «Sabor Express se actualizó ✓». Se probó con el botón, con la app cerrada de fondo, en la primera visita y sin internet |
| En el teléfono, ese aviso tapaba parte del buscador fijo al bajar (lo vio Jhonny) | Sale abajo, encima de la barra de secciones. Se midió a 360 px y con la orilla de un iPhone: no toca el buscador ni los botones. Jhonny lo confirmó en la app instalada de su iPhone |
| Sin internet, la app podía abrir la versión anterior | Abre la última que se guardó |
| Los paneles no tenían cómo volver a «Mi cuenta» (lo vio Jhonny) | Tienen «← Volver» |
| El texto de ayuda del buscador se cortaba a 360 px | Es más corto y cabe |
| La unidad de cada ingrediente se cortaba en computadora | Tiene su propio espacio |
| Había palabras distintas para lo mismo, como «Agregar» y «Sumar» | Una sola palabra para cada cosa ([guía de textos](../diseno/textos.md)) |
| Había que acordarse de registrar la tasa todos los días (lo pidió Jhonny) | El servidor la trae del BCV con la primera visita del día ([ficha 0014](../decisiones/0014-tasa-del-dia-automatica.md)) |
| Quien no tiene cuenta siempre recibía el saludo de Barinas (lo pidió Jhonny) | Recibe el del estado que elija o donde esté ([ficha 0015](../decisiones/0015-ubicacion-y-saludo-del-visitante.md)) |

## Cómo repetir las pruebas

| Dónde | Comando |
|---|---|
| `backend/` | `python manage.py test --noinput --parallel 4` |
| `frontend/` | `npm test` |
