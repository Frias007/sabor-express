// Panel del dueño (RF-19 a RF-21).

import { armar, armarResena } from './cocina.js'
import { exigirRol, exigirSesion } from './cuentas.js'
import { agregar, buscarPorId, despensa, hoy, queGuarda, quitar } from './despensa.js'
import { turnosQueChocan } from './horario.js'
import { exigir, leerDecimal, limpio, PedidoRechazado, revisarTexto } from './validar.js'

// La distancia no se usa en el panel; se mide desde el propio local y da cero.
const armarLocal = (restaurante) => armar(restaurante, restaurante.ubicacion)

/** Los locales de la persona y los que reclamó y siguen en revisión. */
export function misLocales() {
  const { id } = exigirRol('DUEÑO')
  return {
    locales: despensa.restaurantes.filter(({ dueno_id }) => dueno_id === id).map(armarLocal),
    reclamos: despensa.reclamos
      .filter(({ usuario_id, estado }) => usuario_id === id && estado !== 'APROBADO')
      .map((reclamo) => ({
        ...reclamo,
        nombre: buscarPorId('restaurantes', reclamo.restaurante_id).nombre,
      })),
  }
}

/** Rechaza el pedido si el local no es de quien tiene la sesión (RNF-06). */
function exigirMiLocal(restaurante_id) {
  const { id } = exigirRol('DUEÑO')
  const restaurante = buscarPorId('restaurantes', restaurante_id)
  if (restaurante?.dueno_id !== id) throw new PedidoRechazado('Este local no es tuyo.')
  return restaurante
}

/** Locales publicados que todavía no tienen dueño y se pueden reclamar. */
export const localesSinDueno = () =>
  despensa.restaurantes
    .filter(({ dueno_id, estado }) => dueno_id === null && estado === 'ACTIVO')
    .map(({ id, nombre, direccion }) => ({ id, nombre, direccion }))
    .toSorted((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

/** Quien registra o reclama un local pasa a tener el rol de dueño. */
function exigirFuturoDueno() {
  const usuario = exigirSesion()
  if (usuario.rol === 'ADMINISTRADOR') {
    throw new PedidoRechazado('Una cuenta de administrador no puede tener locales.')
  }
  return usuario
}

const TELEFONO = /^\+58 \d{3}-\d{7}$/

/** «0273-5526335», «273 552 63 35» o «+58 273…» quedan como «+58 273-5526335». */
function ordenarTelefono(telefono) {
  const cifras = String(telefono ?? '')
    .replace(/\D/g, '')
    .replace(/^(0058|58|0)/, '')
  return `+58 ${cifras.slice(0, 3)}-${cifras.slice(3)}`
}

function revisarDatos({ nombre, descripcion, direccion, ubicacion, telefono, categorias }) {
  exigir({
    nombre: revisarTexto(nombre, 120, 'Escribe el nombre del local.'),
    descripcion: revisarTexto(descripcion, 600, 'Cuenta qué se come ahí.'),
    direccion: revisarTexto(direccion, 200, 'Escribe la dirección.'),
    ubicacion:
      !(Number.isFinite(ubicacion?.lat) && Number.isFinite(ubicacion?.lng)) &&
      'Toca el mapa para marcar dónde queda.',
    telefono:
      !TELEFONO.test(ordenarTelefono(telefono)) && 'Escribe los 11 números, como 0273-1234567.',
    categorias:
      !(categorias.length > 0 && categorias.every((id) => buscarPorId('categorias', id))) &&
      'Elige al menos un tipo de comida.',
  })
}

function guardarCategorias(restaurante_id, elegidas) {
  quitar('restaurante_categoria', (fila) => fila.restaurante_id === restaurante_id)
  for (const categoria_id of elegidas) {
    despensa.restaurante_categoria.push({ restaurante_id, categoria_id })
  }
}

const datosDelLocal = (pedido) => ({
  nombre: limpio(pedido.nombre),
  descripcion: limpio(pedido.descripcion),
  direccion: limpio(pedido.direccion),
  ubicacion: pedido.ubicacion,
  telefono: ordenarTelefono(pedido.telefono),
  ofrece_delivery: Boolean(pedido.ofrece_delivery),
})

/** Registra un local nuevo. Queda Pendiente: nadie lo ve hasta que lo aprueben (RN-06). */
export const registrarLocal = queGuarda((pedido) => {
  const usuario = exigirFuturoDueno()
  revisarDatos(pedido)
  const restaurante = agregar('restaurantes', {
    ...datosDelLocal(pedido),
    estado: 'PENDIENTE',
    dueno_id: usuario.id,
  })
  guardarCategorias(restaurante.id, pedido.categorias)
  usuario.rol = 'DUEÑO'
  return { id: restaurante.id }
})

/**
 * Pide ser el dueño de un local que ya aparece. El reclamo queda Pendiente y el
 * local sigue visible: si se escondiera, cualquiera podría tumbar el de otro.
 */
export const reclamarLocal = queGuarda(({ restaurante_id }) => {
  const usuario = exigirFuturoDueno()
  if (!localesSinDueno().some(({ id }) => id === restaurante_id)) {
    throw new PedidoRechazado('Ese local ya tiene dueño.')
  }
  const repetido = despensa.reclamos.some(
    (reclamo) =>
      reclamo.restaurante_id === restaurante_id &&
      reclamo.usuario_id === usuario.id &&
      reclamo.estado === 'PENDIENTE',
  )
  if (repetido) throw new PedidoRechazado('Ya reclamaste este local. Lo estamos revisando.')
  agregar('reclamos', {
    restaurante_id,
    usuario_id: usuario.id,
    fecha: hoy(),
    estado: 'PENDIENTE',
  })
  usuario.rol = 'DUEÑO'
})

/**
 * Actualiza los datos del local (RF-20). El nombre ya aprobado no cambia. Si estaba
 * Rechazado, al corregirlo vuelve a Pendiente (Figura 15).
 */
export const actualizarLocal = queGuarda((pedido) => {
  const restaurante = exigirMiLocal(pedido.id)
  const nombreFijo = ['ACTIVO', 'SUSPENDIDO'].includes(restaurante.estado)
  const cambios = nombreFijo ? { ...pedido, nombre: restaurante.nombre } : pedido
  revisarDatos(cambios)
  Object.assign(restaurante, datosDelLocal(cambios))
  guardarCategorias(restaurante.id, pedido.categorias)
  if (restaurante.estado === 'RECHAZADO') restaurante.estado = 'PENDIENTE'
})

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/

/** Cambia el horario completo: una fila por turno (tabla horario_restaurante). */
export const guardarHorario = queGuarda(({ restaurante_id, horarios }) => {
  exigirMiLocal(restaurante_id)
  exigir({
    horarios:
      (horarios.some(({ abre, cierra }) => !HORA.test(abre) || !HORA.test(cierra)) &&
        'Hay un turno sin hora de abrir o de cerrar.') ||
      (turnosQueChocan(horarios) && 'Hay dos turnos que se cruzan. Revisa las horas.'),
  })
  quitar('horario_restaurante', (fila) => fila.restaurante_id === restaurante_id)
  for (const { dia, abre, cierra } of horarios) {
    despensa.horario_restaurante.push({ restaurante_id, dia, abre, cierra })
  }
})

/** Guarda las fotos en el orden en que llegan (tabla foto_restaurante). */
export const guardarFotos = queGuarda(({ restaurante_id, urls }) => {
  exigirMiLocal(restaurante_id)
  quitar('foto_restaurante', (fila) => fila.restaurante_id === restaurante_id)
  urls.forEach((url, posicion) => {
    despensa.foto_restaurante.push({ restaurante_id, url, orden: posicion + 1 })
  })
})

/** Agrega un plato o, si el pedido trae id, cambia el que ya existe (RF-20). */
export const guardarPlato = queGuarda(({ id, restaurante_id, nombre, precio_usd, disponible }) => {
  exigirMiLocal(restaurante_id)
  const precio = leerDecimal(precio_usd)
  exigir({
    nombre: revisarTexto(nombre, 120, 'Escribe el nombre del plato.'),
    precio_usd: !precio && 'Escribe un precio mayor que cero, como 8 o 7,50.',
  })
  const datos = { nombre: limpio(nombre), precio_usd: precio, disponible: Boolean(disponible) }
  if (!id) return agregar('productos', { restaurante_id, ...datos })

  const plato = buscarPorId('productos', id)
  if (plato?.restaurante_id !== restaurante_id) {
    throw new PedidoRechazado('Ese plato no es de tu menú.')
  }
  return Object.assign(plato, datos)
})

export const quitarPlato = queGuarda(({ id, restaurante_id }) => {
  exigirMiLocal(restaurante_id)
  quitar('productos', (plato) => plato.id === id && plato.restaurante_id === restaurante_id)
})

/** Responde una reseña de su local, una sola vez y sin poder borrarla (RF-21, RN-03). */
export const responderResena = queGuarda(({ resena_id, texto }) => {
  const resena = buscarPorId('resenas', resena_id)
  if (!resena || resena.estado === 'OCULTA') {
    throw new PedidoRechazado('Esa reseña ya no está publicada.')
  }
  exigirMiLocal(resena.restaurante_id)
  if (armarResena(resena).respuesta) throw new PedidoRechazado('Ya respondiste esta reseña.')
  exigir({ texto: revisarTexto(texto, 1000, 'Escribe tu respuesta.') })
  agregar('respuestas', { resena_id, texto: limpio(texto), fecha: hoy() })
})
