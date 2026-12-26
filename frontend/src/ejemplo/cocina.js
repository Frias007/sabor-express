// El «cocinero de mentira»: responde lo mismo que responderá la API de Django.
// Aquí están los restaurantes; ver el README de esta carpeta para lo demás.

import { coincidencia, cumpleFiltros, ordenar } from './busqueda.js'
import { conteo_anterior } from './datos/resenas.js'
import { buscarPorId, despensa } from './despensa.js'
import { distanciaEnKm } from './distancia.js'
import { estadoDelHorario } from './horario.js'
import { calcularValoracion, contarEstrellas } from './valoracion.js'

const delRestaurante = (tabla, id) =>
  despensa[tabla].filter(({ restaurante_id }) => restaurante_id === id)

/** Precio promedio de lo disponible, o null si el menú todavía está vacío. */
function precioPromedio(menu) {
  const precios = menu
    .filter(({ disponible }) => disponible)
    .map(({ precio_usd }) => Number(precio_usd))
  if (precios.length === 0) return null
  return precios.reduce((suma, precio) => suma + precio, 0) / precios.length
}

/** Lo que tiene que ver con quien está usando la app. Un visitante no tiene nada. */
function relacionConmigo(id) {
  const esMia = ({ usuario_id }) => usuario_id === despensa.sesion
  const visitas = delRestaurante('visitas', id).filter((visita) => visita.confirmada && esMia(visita))
  return {
    es_favorito: delRestaurante('favoritos', id).some(esMia),
    mi_ultima_visita: visitas.map(({ fecha }) => fecha).toSorted().at(-1) ?? null,
    mi_resena: delRestaurante('resenas', id).find(esMia) ?? null,
  }
}

/** Junta un restaurante con todo lo que está en otras tablas. */
export function armar(restaurante, punto, ahora) {
  const { id } = restaurante
  const menu = delRestaurante('productos', id)
  const horarios = delRestaurante('horario_restaurante', id)
  const conteo = contarEstrellas(delRestaurante('resenas', id), conteo_anterior[id])
  const { valoracion, total } = calcularValoracion(conteo)
  const susCategorias = delRestaurante('restaurante_categoria', id)

  return {
    ...restaurante,
    categorias: despensa.categorias.filter((categoria) =>
      susCategorias.some(({ categoria_id }) => categoria_id === categoria.id),
    ),
    fotos: delRestaurante('foto_restaurante', id).toSorted((a, b) => a.orden - b.orden),
    horarios,
    horario_ahora: estadoDelHorario(horarios, ahora),
    productos: menu,
    precio_promedio: precioPromedio(menu),
    valoracion,
    total_resenas: total,
    conteo_estrellas: conteo,
    distancia_km: distanciaEnKm(punto, restaurante.ubicacion),
    ...relacionConmigo(id),
  }
}

/** Solo los activos se ven: un restaurante Pendiente no aparece (RN-06). */
const visibles = (punto, ahora) =>
  despensa.restaurantes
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

/** Los restaurantes que guardó la persona (RF-14). */
export const misFavoritos = ({ punto }, ahora) =>
  visibles(punto, ahora).filter(({ es_favorito }) => es_favorito)

/** Junta una reseña con su autor, su respuesta y sus reportes. */
export function armarResena(resena) {
  const yo = despensa.sesion
  const reportes = despensa.reportes.filter(({ resena_id }) => resena_id === resena.id)
  return {
    ...resena,
    autor: buscarPorId('usuarios', resena.usuario_id).nombre,
    respuesta: despensa.respuestas.find(({ resena_id }) => resena_id === resena.id) ?? null,
    es_mia: resena.usuario_id === yo,
    ya_la_reporte: reportes.some(({ usuario_id, atendido }) => usuario_id === yo && !atendido),
  }
}

/** Reseñas de un restaurante, de la más nueva a la más vieja, sin las ocultas. */
export function resenasDe({ id }) {
  return delRestaurante('resenas', id)
    .filter(({ estado }) => estado !== 'OCULTA')
    .toSorted((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id)
    .map(armarResena)
}

export const listarCategorias = () => despensa.categorias

/** La tasa vigente es la última que registró el administrador (RF-06). */
export const tasaVigente = () =>
  despensa.tasa_cambio.reduce((ultima, tasa) => (tasa.fecha > ultima.fecha ? tasa : ultima))

export const listarRegiones = () => despensa.regiones

export const obtenerRegion = ({ estado }) =>
  despensa.regiones.find((region) => region.estado === estado) ?? despensa.regiones[0]
