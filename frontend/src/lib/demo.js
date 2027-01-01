// Qué es inventado en los datos de la demo (pedido de Jhonny: que nadie los confunda con
// los reales). La base de datos no lo guarda, porque no es parte de las Figuras 22 a 24:
// se reconoce aquí. Al quitar la demo, se borra este archivo.

// El último espera la aprobación del administrador: también debe decir «Ejemplo» si lo aprueban.
const LOCALES_DE_EJEMPLO = [
  'El Fogón de la Abuela',
  'Pizzas Doña Luna',
  'Pizzería La Llanera',
  'Hamburguesas Por Aprobar',
]

export const marcarLocal = (local) => ({
  ...local,
  es_ejemplo: LOCALES_DE_EJEMPLO.includes(local.nombre),
})
