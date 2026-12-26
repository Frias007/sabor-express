// Buscar, filtrar y ordenar restaurantes (RF-01 a RF-03).

import { sinAcentos } from '../lib/textos.js'

/** Quita mayúsculas, acentos y la «s» final: «Pizzas» y «pizza» son lo mismo. */
export function palabras(texto) {
  return sinAcentos(texto)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((palabra) => (palabra.length > 3 ? palabra.replace(/s$/, '') : palabra))
}

/** Verdadero si cada palabra buscada comienza alguna palabra del texto. */
export function contieneTodas(texto, buscadas) {
  const presentes = palabras(texto)
  return buscadas.every((buscada) =>
    presentes.some((presente) => presente.startsWith(buscada)),
  )
}

/**
 * Busca por nombre, plato o tipo de comida (RF-01).
 * Responde null si no coincide, o { plato } con el plato encontrado, si lo hay.
 */
export function coincidencia(restaurante, texto) {
  const buscadas = palabras(texto)
  if (buscadas.length === 0) return { plato: null }

  const plato = restaurante.productos.find(
    ({ nombre, disponible }) => disponible && contieneTodas(nombre, buscadas),
  )
  if (plato) return { plato }

  const tipos = restaurante.categorias.map(({ nombre }) => nombre).join(' ')
  return contieneTodas(`${restaurante.nombre} ${tipos}`, buscadas) ? { plato: null } : null
}

/** Rangos del filtro de precio, según el precio promedio del menú disponible. */
export const RANGOS_DE_PRECIO = {
  'hasta-10': ({ precio_promedio: precio }) => precio <= 10,
  '10-a-15': ({ precio_promedio: precio }) => precio > 10 && precio <= 15,
  'mas-de-15': ({ precio_promedio: precio }) => precio > 15,
}

/** Verdadero si el restaurante cumple todos los filtros marcados (RF-02). */
export function cumpleFiltros(restaurante, filtros) {
  const { categoria, abierto, distancia, precio, delivery } = filtros
  if (categoria && !restaurante.categorias.some(({ id }) => id === categoria)) return false
  if (abierto && !restaurante.horario_ahora.abierto) return false
  if (distancia && restaurante.distancia_km > distancia) return false
  if (delivery && !restaurante.ofrece_delivery) return false
  if (precio) {
    // Sin platos no hay precio promedio: el local no entra en ningún rango.
    if (restaurante.precio_promedio === null) return false
    if (!RANGOS_DE_PRECIO[precio]?.(restaurante)) return false
  }
  return true
}

// Se compara la nota con un decimal, que es la que la gente ve en pantalla.
const nota = ({ valoracion }) => Math.round(valoracion * 10)

/**
 * Ordena por valoración ponderada y distancia (RF-03): primero la mejor nota y,
 * si empatan, el más cercano. Con orden «cercania», al revés.
 */
export function ordenar(restaurantes, orden) {
  const porNota = (a, b) => nota(b) - nota(a)
  const porCercania = (a, b) => a.distancia_km - b.distancia_km
  const [primero, desempate] =
    orden === 'cercania' ? [porCercania, porNota] : [porNota, porCercania]
  return restaurantes.toSorted((a, b) => primero(a, b) || desempate(a, b))
}
