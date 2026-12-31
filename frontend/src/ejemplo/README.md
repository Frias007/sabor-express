# Cocina de ejemplo (solo para los paneles)

> **Ya casi no se usa.** Desde el Hilo 9, las pantallas de Restaurantes, Recetas y Mi cuenta hablan con Django. Esta carpeta solo atiende la vista de muestra de los paneles de Gestión y se borra en el Hilo 10, al conectarlos.

Aquí vive un «cocinero de mentira». Hace el trabajo de Django mientras los paneles no se conectan:

- `datos/`: la despensa de ejemplo. Cada lista tiene la forma de su tabla. Mezcla locales reales y de ejemplo (ver abajo).
- `horario.js`, `valoracion.js`, `distancia.js` y `busqueda.js`: las reglas (abierto o cerrado, promedio bayesiano, kilómetros y filtros), con sus pruebas al lado.
- `cocina.js`: junta los datos con las reglas y responde lo de los restaurantes, igual que lo hará la API.
- `cuentas.js`, `opiniones.js`, `recetario.js`, `duenos.js` y `administradores.js`: lo mismo para cuentas y favoritos; visitas, reseñas y reportes; recetas; y los dos paneles.
- `validar.js`: revisa cada pedido antes de guardarlo.
- `despensa.js`: todas las tablas juntas. Los cambios se guardan en `sessionStorage`, una libreta que el navegador le da a cada pestaña: aguantan al recargar y se borran al cerrarla. Nadie ve lo que hizo otra persona.

Los paneles no saben que esto existe: solo hablan con `src/lib/apiDeGestion.js`.

## Qué es real y qué es inventado

| Locales | Datos | Reseñas |
|---|---|---|
| **Reales** (5): El Budare, La Cachamita Dorada, La Cascada, Ahumados Restaurant y El Pollo Dorado | Dirección, teléfono público, horario, menú y precios reales, de diciembre de 2026. Las fotos están en Cloudinary y son **provisionales**: se cambian antes del 3 de enero de 2027 | Ninguna. No se inventan opiniones sobre un negocio que existe |
| **De ejemplo** (3): El Fogón de la Abuela, Pizzas Doña Luna y Pizzería La Llanera | Todo inventado. Llevan la etiqueta «Ejemplo» en pantalla | Inventadas, para mostrar las estrellas y el Top |

Las **personas, sus correos (`@example.com`), las recetas y sus opiniones** también son inventados. Los reportes, las respuestas y los reclamos usan solo los locales de ejemplo.

La tasa del día también es de ejemplo, y el menú lo dice. El campo `es_ejemplo` existe solo en el prototipo: no es una columna de la base de datos.

## Forma de los datos

Sigue las Figuras 22 a 24, más lo que Jhonny decidió el 25 de diciembre de 2026 (las figuras al día están en [docs/diagramas](../../../docs/diagramas/README.md)):

| Dato | Dónde se guarda | Detalle |
|---|---|---|
| Teléfono | `restaurante.telefono` | Solo el número público del local |
| Fotos | `foto_restaurante` | restaurante, url, orden |
| Horario | `horario_restaurante` | restaurante, día, abre, cierra. Reemplaza al campo `horario` |
| Tasa del día | `tasa_cambio` | fecha, valor en Bs, registrada por |
| Reclamos de locales | `reclamos` | En la base es la tabla `reclamo_restaurante`, que además guarda un mensaje y quién lo revisó ([ficha 0003](../../../docs/decisiones/0003-modelo-de-datos.md)) |

**Horario:** `dia` va de 0 (lunes) a 6 (domingo), igual que en Python. Si `cierra` es menor que `abre`, el local cierra al día siguiente: `18:00` a `02:00` termina de madrugada. Si las dos horas son iguales, abre las 24 horas. Un día puede tener dos turnos (dos filas), y un día sin filas está cerrado.
