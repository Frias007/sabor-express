# Cocina de ejemplo (solo para el prototipo)

Aquí vive un «cocinero de mentira». Hace el trabajo de Django mientras Django no existe:

- `datos/`: la despensa de ejemplo. Cada lista tiene la forma de su tabla. Mezcla locales reales y de ejemplo (ver abajo).
- `horario.js`, `valoracion.js`, `distancia.js` y `busqueda.js`: las reglas (abierto o cerrado, promedio bayesiano, kilómetros y filtros), con sus pruebas al lado.
- `cocina.js`: junta los datos con las reglas y responde lo mismo que responderá la API.

Las pantallas no saben que esto existe: solo hablan con `src/lib/api.js`, la ventanilla. En la Fase 4 la ventanilla llamará a la API de verdad y esta carpeta se borra.

## Qué es real y qué es inventado

| Locales | Datos | Reseñas |
|---|---|---|
| **Reales** (5): El Budare, La Cachamita Dorada, La Cascada, Ahumados Restaurant y El Pollo Dorado | Dirección, teléfono público, horario, menú y precios reales, de diciembre de 2026. Las fotos de `public/locales/` son **provisionales**: se cambian antes del 3 de enero de 2027 | Ninguna. No se inventan opiniones sobre un negocio que existe |
| **De ejemplo** (3): El Fogón de la Abuela, Pizzas Doña Luna y Pizzería La Llanera | Todo inventado. Llevan la etiqueta «Ejemplo» en pantalla | Inventadas, para mostrar las estrellas y el Top |

La tasa del día también es de ejemplo, y el menú lo dice. El campo `es_ejemplo` existe solo en el prototipo: no es una columna de la base de datos.

## Forma de los datos

Sigue las Figuras 22 y 23, más lo que Jhonny decidió el 25 de diciembre de 2026 (las figuras se actualizan en la Fase 2):

| Dato | Dónde se guarda | Detalle |
|---|---|---|
| Teléfono | `restaurante.telefono` | Solo el número público del local |
| Fotos | `foto_restaurante` | restaurante, url, orden |
| Horario | `horario_restaurante` | restaurante, día, abre, cierra. Reemplaza al campo `horario` |
| Tasa del día | `tasa_cambio` | fecha, valor en Bs, registrada por |

**Horario:** `dia` va de 0 (lunes) a 6 (domingo), igual que en Python. Si `cierra` es menor que `abre`, el local cierra al día siguiente: `18:00` a `02:00` termina de madrugada. Si las dos horas son iguales, abre las 24 horas. Un día puede tener dos turnos (dos filas), y un día sin filas está cerrado.
