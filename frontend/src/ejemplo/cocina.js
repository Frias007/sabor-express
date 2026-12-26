// El «cocinero de mentira»: responde lo mismo que responderá la API de Django.
// Ver el README de esta carpeta.

import { coincidencia, cumpleFiltros, ordenar } from './busqueda.js'
import { categorias, restaurante_categoria } from './datos/categorias.js'
import { foto_restaurante } from './datos/fotos.js'
import { horario_restaurante } from './datos/horarios.js'
import { productos } from './datos/productos.js'
import { regiones } from './datos/regiones.js'
import { conteo_anterior, resenas } from './datos/resenas.js'
import { restaurantes } from './datos/restaurantes.js'
import { tasa_cambio } from './datos/tasas.js'
import { distanciaEnKm } from './distancia.js'
import { estadoDelHorario } from './horario.js'
import { calcularValoracion, contarEstrellas } from './valoracion.js'

const delRestaurante = (tabla, id) =>
  tabla.filter(({ restaurante_id }) => restaurante_id === id)

function precioPromedio(menu) {
  const precios = menu
    .filter(({ disponible }) => disponible)
    .map(({ precio_usd }) => Number(precio_usd))
  return precios.reduce((suma, precio) => suma + precio, 0) / precios.length
}

/** Junta un restaurante con todo lo que está en otras tablas. */
function armar(restaurante, punto, ahora) {
  const { id } = restaurante
  const menu = delRestaurante(productos, id)
  const horarios = delRestaurante(horario_restaurante, id)
  const conteo = contarEstrellas(delRestaurante(resenas, id), conteo_anterior[id])
  const { valoracion, total } = calcularValoracion(conteo)
  const susCategorias = delRestaurante(restaurante_categoria, id)

  return {
    ...restaurante,
    categorias: categorias.filter((categoria) =>
      susCategorias.some(({ categoria_id }) => categoria_id === categoria.id),
    ),
    fotos: delRestaurante(foto_restaurante, id).toSorted((a, b) => a.orden - b.orden),
    horarios,
    horario_ahora: estadoDelHorario(horarios, ahora),
    productos: menu,
    precio_promedio: precioPromedio(menu),
    valoracion,
    total_resenas: total,
    conteo_estrellas: conteo,
    distancia_km: distanciaEnKm(punto, restaurante.ubicacion),
  }
}

/** Solo los activos se ven: un restaurante Pendiente no aparece (RN-06). */
const visibles = (punto, ahora) =>
  restaurantes
    .filter(({ estado }) => estado === 'ACTIVO')
    .map((restaurante) => armar(restaurante, punto, ahora))

export function buscarRestaurantes({ punto, texto = '', orden, ...filtros }, ahora) {
  const encontrados = visibles(punto, ahora).flatMap((restaurante) => {
    const coincide = coincidencia(restaurante, texto)
    if (!coincide || !cumpleFiltros(restaurante, filtros)) return []
    return [{ ...restaurante, plato_encontrado: coincide.plato }]
  })
  return ordenar(encontrados, orden)
}

/** Mejor valorados por la gente: sin reseñas todavía no se entra al Top. */
export function topDeLugares({ punto, cantidad }, ahora) {
  const conResenas = visibles(punto, ahora).filter(({ total_resenas }) => total_resenas > 0)
  return ordenar(conResenas).slice(0, cantidad)
}

export function obtenerRestaurante({ id, punto }, ahora) {
  return visibles(punto, ahora).find((restaurante) => restaurante.id === id) ?? null
}

/** Reseñas de un restaurante, de la más nueva a la más vieja, sin las ocultas. */
export function resenasDe({ id }) {
  return delRestaurante(resenas, id)
    .filter(({ estado }) => estado !== 'OCULTA')
    .toSorted((a, b) => b.fecha.localeCompare(a.fecha))
}

export const listarCategorias = () => categorias

/** La tasa vigente es la última que registró el administrador. */
export const tasaVigente = () =>
  tasa_cambio.reduce((ultima, tasa) => (tasa.fecha > ultima.fecha ? tasa : ultima))

export const obtenerRegion = ({ estado }) =>
  regiones.find((region) => region.estado === estado) ?? regiones[0]
