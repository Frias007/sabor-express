// La ventanilla: el único lugar por donde las pantallas piden datos.
//
// Hoy responde la cocina de ejemplo. En la Fase 4 cada función hará un fetch a la
// API de Django y las pantallas no tendrán que cambiar. Por eso todas son
// «async», aunque hoy la respuesta sea inmediata.

import * as cocina from '../ejemplo/cocina.js'

/** Futuro GET /restaurantes, con el texto, los filtros y el orden. */
export async function buscarRestaurantes(filtros) {
  return cocina.buscarRestaurantes(filtros)
}

/** Restaurantes mejor valorados (RF-04). */
export async function obtenerTop({ punto, cantidad }) {
  return cocina.topDeLugares({ punto, cantidad })
}

/** Futuro GET /restaurantes/{id}, con la distancia (Figura 18). */
export async function obtenerRestaurante({ id, punto }) {
  return cocina.obtenerRestaurante({ id, punto })
}

export async function obtenerResenas({ id }) {
  return cocina.resenasDe({ id })
}

export async function obtenerCategorias() {
  return cocina.listarCategorias()
}

/** Tasa del día para mostrar los precios en bolívares (RF-06). */
export async function obtenerTasa() {
  return cocina.tasaVigente()
}

/** Región con su saludo (RF-25). */
export async function obtenerRegion({ estado }) {
  return cocina.obtenerRegion({ estado })
}
