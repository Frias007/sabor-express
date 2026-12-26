// Panel del administrador (RF-22 a RF-24).

import { palabras } from './busqueda.js'
import { armar, armarResena } from './cocina.js'
import { exigirRol } from './cuentas.js'
import { agregar, buscarPorId, despensa, hoy, queGuarda, quitar } from './despensa.js'
import { exigir, leerDecimal, limpio, PedidoRechazado, revisarTexto } from './validar.js'

const exigirAdministrador = () => exigirRol('ADMINISTRADOR')

// --- Restaurantes (RF-22) ---

/** Todos los restaurantes, en cualquier estado, con el nombre de su dueño. */
export function restaurantesPorRevisar() {
  exigirAdministrador()
  return {
    restaurantes: despensa.restaurantes
      .map((restaurante) => ({
        ...armar(restaurante, restaurante.ubicacion),
        dueno: buscarPorId('usuarios', restaurante.dueno_id)?.nombre ?? null,
      }))
      .toSorted((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
    reclamos: despensa.reclamos
      .filter(({ estado }) => estado === 'PENDIENTE')
      .map((reclamo) => ({
        ...reclamo,
        local: buscarPorId('restaurantes', reclamo.restaurante_id).nombre,
        persona: buscarPorId('usuarios', reclamo.usuario_id).nombre,
        correo: buscarPorId('usuarios', reclamo.usuario_id).correo,
      })),
  }
}

// Las flechas de la Figura 15 que decide el administrador: estado actual → destinos.
const CAMBIOS_DE_ESTADO = {
  PENDIENTE: ['ACTIVO', 'RECHAZADO'],
  ACTIVO: ['SUSPENDIDO'],
  SUSPENDIDO: ['ACTIVO'],
}

export const cambiarEstadoDelLocal = queGuarda(({ id, estado }) => {
  exigirAdministrador()
  const restaurante = buscarPorId('restaurantes', id)
  if (!CAMBIOS_DE_ESTADO[restaurante?.estado]?.includes(estado)) {
    throw new PedidoRechazado('Ese cambio de estado no es posible.')
  }
  restaurante.estado = estado
})

/** Aprueba o rechaza un reclamo. Al aprobarlo, la persona queda como dueña. */
export const decidirReclamo = queGuarda(({ id, aprobar }) => {
  exigirAdministrador()
  const reclamo = buscarPorId('reclamos', id)
  if (reclamo?.estado !== 'PENDIENTE') throw new PedidoRechazado('Ese reclamo ya fue revisado.')
  if (!aprobar) {
    reclamo.estado = 'RECHAZADO'
    return
  }
  const { restaurante_id, usuario_id } = reclamo
  buscarPorId('restaurantes', restaurante_id).dueno_id = usuario_id
  // Un local tiene un solo dueño: los demás reclamos del mismo local se rechazan.
  for (const otro of despensa.reclamos) {
    if (otro.restaurante_id === restaurante_id && otro.estado === 'PENDIENTE') {
      otro.estado = 'RECHAZADO'
    }
  }
  reclamo.estado = 'APROBADO'
})

// --- Moderación (RF-23, Figura 16) ---

/** Reseñas con reportes sin atender, de la más vieja a la más nueva. */
export function resenasReportadas() {
  exigirAdministrador()
  return despensa.resenas
    .filter(({ estado }) => estado === 'REPORTADA' || estado === 'EN_REVISION')
    .map((resena) => ({
      ...armarResena(resena),
      local: buscarPorId('restaurantes', resena.restaurante_id).nombre,
      reportes: despensa.reportes
        .filter(({ resena_id, atendido }) => resena_id === resena.id && !atendido)
        .map((reporte) => ({
          ...reporte,
          persona: buscarPorId('usuarios', reporte.usuario_id).nombre,
        })),
    }))
    .toSorted((a, b) => a.fecha.localeCompare(b.fecha))
}

/** Reportada pasa a En revisión cuando el administrador la abre. */
export const revisarResena = queGuarda(({ id }) => {
  exigirAdministrador()
  const resena = buscarPorId('resenas', id)
  if (resena?.estado !== 'REPORTADA') throw new PedidoRechazado('Esa reseña no está reportada.')
  resena.estado = 'EN_REVISION'
})

/** Cierra la revisión: la reseña vuelve a Publicada o queda Oculta y no cuenta (RN-04). */
export const decidirResena = queGuarda(({ id, ocultar }) => {
  exigirAdministrador()
  const resena = buscarPorId('resenas', id)
  if (resena?.estado !== 'EN_REVISION') throw new PedidoRechazado('Primero revisa la reseña.')
  resena.estado = ocultar ? 'OCULTA' : 'PUBLICADA'
  for (const reporte of despensa.reportes) {
    if (reporte.resena_id === id) reporte.atendido = true
  }
})

// --- Contenido (RF-24) ---

export function historialDeTasas() {
  exigirAdministrador()
  return despensa.tasa_cambio
    .toSorted((a, b) => b.fecha.localeCompare(a.fecha))
    .map((tasa) => ({
      ...tasa,
      persona: buscarPorId('usuarios', tasa.registrada_por).nombre,
    }))
}

/** Registra la tasa de hoy. Si ya había una con esta fecha, la corrige. */
export const registrarTasa = queGuarda(({ valor_bs }) => {
  const { id: registrada_por } = exigirAdministrador()
  const valor = leerDecimal(valor_bs)
  exigir({ valor_bs: !valor && 'Escribe cuántos bolívares vale un dólar, como 500 o 512,35.' })
  const fecha = hoy()
  const deHoy = despensa.tasa_cambio.find((tasa) => tasa.fecha === fecha)
  // En el prototipo toda tasa es de ejemplo, también la que se registra probando.
  const datos = { fecha, valor_bs: valor, registrada_por, es_ejemplo: true }
  if (deHoy) Object.assign(deHoy, datos)
  else agregar('tasa_cambio', datos)
})

// Las dos listas de categorías, con la tabla que dice quién las usa.
const LISTAS = {
  restaurantes: { tabla: 'categorias', usos: 'restaurante_categoria' },
  recetas: { tabla: 'categorias_receta', usos: 'receta_categoria' },
}

export function categoriasConUso() {
  exigirAdministrador()
  const contar = ({ tabla, usos }) =>
    despensa[tabla].map((categoria) => ({
      ...categoria,
      usos: despensa[usos].filter(({ categoria_id }) => categoria_id === categoria.id).length,
    }))
  return { restaurantes: contar(LISTAS.restaurantes), recetas: contar(LISTAS.recetas) }
}

const iguales = (a, b) => palabras(a).join(' ') === palabras(b).join(' ')

/** Agrega una categoría o, si el pedido trae id, le cambia el nombre. */
export const guardarCategoria = queGuarda(({ lista, id, nombre }) => {
  exigirAdministrador()
  const { tabla } = LISTAS[lista]
  const repetida = despensa[tabla].some((fila) => fila.id !== id && iguales(fila.nombre, nombre))
  exigir({
    nombre:
      revisarTexto(nombre, 60, 'Escribe el nombre de la categoría.') ||
      (repetida && 'Ya existe una categoría con ese nombre.'),
  })
  if (id) buscarPorId(tabla, id).nombre = limpio(nombre)
  else agregar(tabla, { nombre: limpio(nombre) })
})

/** Solo se quita una categoría que nadie usa: así ninguna ficha queda sin ella. */
export const quitarCategoria = queGuarda(({ lista, id }) => {
  exigirAdministrador()
  const { tabla, usos } = LISTAS[lista]
  if (despensa[usos].some(({ categoria_id }) => categoria_id === id)) {
    throw new PedidoRechazado('Esa categoría está en uso.')
  }
  quitar(tabla, (fila) => fila.id === id)
})

export function recetasParaMarcar() {
  exigirAdministrador()
  return despensa.recetas
    .map(({ id, nombre, es_tipica, autor_id }) => ({
      id,
      nombre,
      es_tipica,
      autor: buscarPorId('usuarios', autor_id).nombre,
    }))
    .toSorted((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

export const marcarTipica = queGuarda(({ id, es_tipica }) => {
  exigirAdministrador()
  buscarPorId('recetas', id).es_tipica = es_tipica
})

/** Agrega un estado con su saludo o, si el pedido trae id, los cambia (RF-24 y RF-25). */
export const guardarRegion = queGuarda(({ id, estado, saludo }) => {
  exigirAdministrador()
  const repetida = despensa.regiones.some((fila) => fila.id !== id && iguales(fila.estado, estado))
  exigir({
    estado:
      revisarTexto(estado, 50, 'Escribe el nombre del estado.') ||
      (repetida && 'Ese estado ya está en la lista.'),
    saludo: revisarTexto(saludo, 100, 'Escribe el saludo.'),
  })
  const datos = { estado: limpio(estado), saludo: limpio(saludo) }
  if (id) Object.assign(buscarPorId('regiones', id), datos)
  else agregar('regiones', datos)
})
