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

// Las tasas inventadas llegan hasta este día. La primera que registre el administrador ya
// es de verdad, y el menú deja de decir «de ejemplo».
const ULTIMA_TASA_DE_EJEMPLO = '2026-12-25'

export const marcarLocal = (local) => ({
  ...local,
  es_ejemplo: LOCALES_DE_EJEMPLO.includes(local.nombre),
})

export const marcarTasa = (tasa) => ({
  ...tasa,
  es_ejemplo: tasa.fecha <= ULTIMA_TASA_DE_EJEMPLO,
})
