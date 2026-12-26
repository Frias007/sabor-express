// Recetas: buscar, crear, guardar y valorar (RF-15 a RF-18).

import { UNIDADES } from '../lib/unidades.js'
import { contieneTodas, palabras } from './busqueda.js'
import { exigirSesion } from './cuentas.js'
import { agregar, buscarPorId, despensa, queGuarda, quitar } from './despensa.js'
import {
  exigir,
  leerDecimal,
  limpio,
  PedidoRechazado,
  revisarEstrellas,
  revisarTexto,
} from './validar.js'
import { calcularValoracion, contarEstrellas } from './valoracion.js'

const FALTANTES_PERMITIDOS = 2

const deLaReceta = (tabla, id) => despensa[tabla].filter(({ receta_id }) => receta_id === id)

/** Junta una receta con todo lo que está en otras tablas. */
function armar(receta) {
  const { id } = receta
  const opiniones = deLaReceta('valoraciones_receta', id)
  // El mismo promedio de los restaurantes: una sola opinión no le gana a muchas.
  const { valoracion, total } = calcularValoracion(contarEstrellas(opiniones))
  const susCategorias = deLaReceta('receta_categoria', id).map((fila) => fila.categoria_id)
  const esMia = ({ usuario_id }) => usuario_id === despensa.sesion

  return {
    ...receta,
    autor: buscarPorId('usuarios', receta.autor_id).nombre,
    es_mia: receta.autor_id === despensa.sesion,
    categorias: despensa.categorias_receta.filter((fila) => susCategorias.includes(fila.id)),
    ingredientes: deLaReceta('receta_ingrediente', id).map((fila) => ({
      ...buscarPorId('ingredientes', fila.ingrediente_id),
      cantidad: fila.cantidad,
      unidad: fila.unidad,
    })),
    valoracion,
    total_valoraciones: total,
    guardada: deLaReceta('recetas_guardadas', id).some(esMia),
    ya_la_valore: opiniones.some(esMia),
  }
}

const todas = () => despensa.recetas.map(armar)

const nota = ({ valoracion }) => Math.round(valoracion * 10)

/** Primero las mejor valoradas; si empatan, la que tiene más opiniones (RF-15). */
const porValoracion = (a, b) =>
  nota(b) - nota(a) ||
  b.total_valoraciones - a.total_valoraciones ||
  a.nombre.localeCompare(b.nombre, 'es')

/** Busca por nombre y categoría (RF-15). */
export function buscarRecetas({ texto = '', categoria = null } = {}) {
  const buscadas = palabras(texto)
  return todas()
    .filter(({ nombre, categorias }) => {
      if (categoria && !categorias.some(({ id }) => id === categoria)) return false
      return contieneTodas(nombre, buscadas)
    })
    .toSorted(porValoracion)
}

/**
 * Compara lo que hay en casa con cada receta (RF-16, RN-07 y Figura 17). Muestra las
 * que tienen 2 faltantes o menos, primero las completas. La sal, el agua y el aceite
 * no cuentan. Si empatan, va antes la que usa más de lo que la persona marcó.
 */
export function buscarPorIngredientes({ tengo }) {
  return todas()
    .map((receta) => {
      const necesarios = receta.ingredientes.filter(({ es_basico }) => !es_basico)
      const faltan = necesarios.filter(({ id }) => !tengo.includes(id))
      return { ...receta, faltan, coinciden: necesarios.length - faltan.length }
    })
    .filter(({ faltan }) => faltan.length <= FALTANTES_PERMITIDOS)
    .toSorted(
      (a, b) =>
        a.faltan.length - b.faltan.length || b.coinciden - a.coinciden || porValoracion(a, b),
    )
}

const resumen = ({ id, nombre, autor }) => ({ id, nombre, autor })

export function obtenerReceta({ id }) {
  const receta = buscarPorId('recetas', id)
  if (!receta) return null
  const origen = buscarPorId('recetas', receta.receta_origen_id)
  return {
    ...armar(receta),
    origen: origen ? resumen(armar(origen)) : null,
    versiones: todas()
      .filter(({ receta_origen_id }) => receta_origen_id === id)
      .map(resumen),
    opiniones: deLaReceta('valoraciones_receta', id)
      .toReversed()
      .map((opinion) => ({
        ...opinion,
        autor: buscarPorId('usuarios', opinion.usuario_id).nombre,
      })),
  }
}

export const listarCategoriasDeReceta = () => despensa.categorias_receta

const porNombre = (a, b) => a.nombre.localeCompare(b.nombre, 'es')

export const listarIngredientes = () => despensa.ingredientes.toSorted(porNombre)

export const misRecetas = () => todas().filter(({ es_mia }) => es_mia)

export const misRecetasGuardadas = () => todas().filter(({ guardada }) => guardada)

const clave = (nombre) => palabras(nombre).join(' ')

/** Reusa el ingrediente si ya existe («Huevos» es «Huevo»); si no, lo agrega. */
function ingredienteLlamado(nombre) {
  return (
    despensa.ingredientes.find((fila) => clave(fila.nombre) === clave(nombre)) ??
    agregar('ingredientes', { nombre: limpio(nombre), es_basico: false })
  )
}

function revisarIngredientes(ingredientes) {
  if (ingredientes.length === 0) return 'Agrega al menos un ingrediente.'
  for (const { nombre, cantidad, unidad } of ingredientes) {
    if (!clave(nombre)) return 'Hay un ingrediente sin nombre.'
    if (limpio(nombre).length > 80) return 'Hay un ingrediente con un nombre muy largo.'
    if (!leerDecimal(cantidad, 999_999)) return `Revisa la cantidad de «${limpio(nombre)}».`
    if (!UNIDADES.includes(unidad)) return `Elige la unidad de «${limpio(nombre)}».`
  }
  const claves = ingredientes.map(({ nombre }) => clave(nombre))
  const repetido = ingredientes.find((_, i) => claves.indexOf(claves[i]) !== i)
  return repetido && `«${limpio(repetido.nombre)}» está repetido.`
}

/**
 * Publica una receta nueva (RF-17) o la versión de otra (RF-18). La versión es una
 * receta aparte, con sus propias filas: la original nunca se toca (RN-05).
 */
export const publicarReceta = queGuarda((pedido) => {
  const { id: autor_id } = exigirSesion()
  const { nombre, porciones, categorias, ingredientes, preparacion, receta_origen_id } = pedido
  const pasos = limpio(preparacion)
    .split('\n')
    .map((paso) => paso.trim())
    .filter(Boolean)

  if (receta_origen_id && !buscarPorId('recetas', receta_origen_id)) {
    throw new PedidoRechazado('La receta original ya no está.')
  }
  exigir({
    nombre: revisarTexto(nombre, 150, 'Ponle un nombre a tu receta.'),
    porciones:
      !(Number.isInteger(porciones) && porciones >= 1 && porciones <= 100) &&
      'Escribe un número entre 1 y 100.',
    categorias:
      !(
        categorias.length > 0 && categorias.every((id) => buscarPorId('categorias_receta', id))
      ) && 'Elige al menos una categoría.',
    ingredientes: revisarIngredientes(ingredientes),
    preparacion: pasos.length === 0 && 'Cuenta cómo se prepara.',
  })

  const receta = agregar('recetas', {
    nombre: limpio(nombre),
    preparacion: pasos.join('\n'),
    porciones,
    es_tipica: false,
    autor_id,
    receta_origen_id: receta_origen_id ?? null,
  })
  for (const categoria_id of categorias) {
    despensa.receta_categoria.push({ receta_id: receta.id, categoria_id })
  }
  for (const fila of ingredientes) {
    despensa.receta_ingrediente.push({
      receta_id: receta.id,
      ingrediente_id: ingredienteLlamado(fila.nombre).id,
      cantidad: leerDecimal(fila.cantidad),
      unidad: fila.unidad,
    })
  }
  return armar(receta)
})

export const cambiarGuardada = queGuarda(({ receta_id, guardar }) => {
  const { id: usuario_id } = exigirSesion()
  quitar(
    'recetas_guardadas',
    (fila) => fila.usuario_id === usuario_id && fila.receta_id === receta_id,
  )
  if (guardar) despensa.recetas_guardadas.push({ usuario_id, receta_id })
})

/** Estrellas y, si la persona quiere, un comentario (RF-17). */
export const valorarReceta = queGuarda(({ receta_id, estrellas, comentario }) => {
  const { id: usuario_id } = exigirSesion()
  if (!buscarPorId('recetas', receta_id)) throw new PedidoRechazado('Esta receta ya no está.')
  if (deLaReceta('valoraciones_receta', receta_id).some((fila) => fila.usuario_id === usuario_id)) {
    throw new PedidoRechazado('Ya valoraste esta receta.')
  }
  exigir({
    estrellas: revisarEstrellas(estrellas),
    comentario: limpio(comentario) && revisarTexto(comentario, 1000),
  })
  return agregar('valoraciones_receta', {
    receta_id,
    usuario_id,
    estrellas,
    comentario: limpio(comentario),
  })
})
