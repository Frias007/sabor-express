// La despensa: todas las tablas juntas, en un solo lugar que se puede cambiar.
//
// En la app real esto es PostgreSQL. Aquí los cambios se guardan en la pestaña del
// navegador (sessionStorage): sobreviven al recargar y se borran al cerrarla. Así
// cualquiera puede probar el prototipo sin dañarle los datos a nadie.

import { categorias, restaurante_categoria } from './datos/categorias.js'
import { foto_restaurante } from './datos/fotos.js'
import { horario_restaurante } from './datos/horarios.js'
import { productos } from './datos/productos.js'
import * as recetas from './datos/recetas.js'
import { regiones } from './datos/regiones.js'
import { reportes, resenas, respuestas, visitas } from './datos/resenas.js'
import { restaurantes } from './datos/restaurantes.js'
import { tasa_cambio } from './datos/tasas.js'
import { favoritos, reclamos, usuarios } from './datos/usuarios.js'

// Si cambia la forma de las tablas se sube el número, y lo guardado antes se ignora.
const NOMBRE = 'sabor-express:despensa:1'

const TABLAS = {
  categorias,
  restaurante_categoria,
  foto_restaurante,
  horario_restaurante,
  productos,
  ...recetas,
  regiones,
  reportes,
  resenas,
  respuestas,
  visitas,
  restaurantes,
  tasa_cambio,
  favoritos,
  reclamos,
  usuarios,
  // Quién tiene la sesión iniciada: el id del usuario, o null si es un visitante.
  sesion: null,
}

const nueva = () => structuredClone(TABLAS)

function guardada() {
  try {
    return JSON.parse(globalThis.sessionStorage?.getItem(NOMBRE) ?? 'null')
  } catch {
    return null
  }
}

export const despensa = guardada() ?? nueva()

/** Vuelve a los datos del principio. Lo usan las pruebas. */
export const reponer = () => Object.assign(despensa, nueva())

function guardar() {
  try {
    globalThis.sessionStorage?.setItem(NOMBRE, JSON.stringify(despensa))
  } catch {
    // Sin espacio (por ejemplo, por muchas fotos): el cambio vive hasta recargar.
  }
}

/** Envuelve una función que cambia datos para que, al terminar bien, se guarden. */
export const queGuarda =
  (accion) =>
  (...datos) => {
    const respuesta = accion(...datos)
    guardar()
    return respuesta
  }

export const buscarPorId = (tabla, id) => despensa[tabla].find((fila) => fila.id === id)

/** Agrega una fila con el siguiente id, como el «serial» de PostgreSQL. */
export function agregar(tabla, datos) {
  const id = Math.max(0, ...despensa[tabla].map((fila) => fila.id)) + 1
  const fila = { id, ...datos }
  despensa[tabla].push(fila)
  return fila
}

/** Quita las filas que cumplen la condición. */
export function quitar(tabla, condicion) {
  despensa[tabla] = despensa[tabla].filter((fila) => !condicion(fila))
}

const CALENDARIO_DE_BARINAS = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Caracas' })

/** Fecha de hoy en Barinas: «2026-12-26». */
export const hoy = () => CALENDARIO_DE_BARINAS.format(new Date())
