// De qué estado saludamos a quien no tiene cuenta (RF-25, ficha 0015).

import { sinAcentos } from './textos.js'

/** Donde comienza Sabor Express. Es el saludo mientras no se sepa otra cosa. */
export const BARINAS = { estado: 'Barinas', saludo: '¡Épale, llanero!' }

const NOMBRE = 'sabor-express:region'

/** El estado que eligió en este teléfono: { id, estado, saludo }, o null. */
export function regionElegida() {
  try {
    const guardada = JSON.parse(globalThis.localStorage?.getItem(NOMBRE) ?? 'null')
    return guardada?.estado && guardada.saludo ? guardada : null
  } catch {
    return null
  }
}

export function guardarRegionElegida({ id, estado, saludo }) {
  try {
    localStorage.setItem(NOMBRE, JSON.stringify({ id, estado, saludo }))
  } catch {
    // Sin permiso para guardar: la elección vale hasta cerrar la app.
  }
}

const llamada = (regiones, estado) =>
  estado && regiones.find((region) => sinAcentos(region.estado) === sinAcentos(estado))

/**
 * Manda lo que eligió la persona; después, el estado donde está; y si no, Barinas. De la
 * elegida se busca el saludo al día, por si el administrador lo cambió. Un estado que
 * todavía no tiene saludo recibe el de Barinas.
 */
export function regionDelVisitante({ regiones = [], elegida, estado }) {
  if (elegida) return regiones.find(({ id }) => id === elegida.id) ?? elegida
  return llamada(regiones, estado) ?? llamada(regiones, BARINAS.estado) ?? BARINAS
}
