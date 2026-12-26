// Visitas, reseñas y reportes de restaurantes (RF-11 a RF-13).

import { exigirSesion } from './cuentas.js'
import { agregar, buscarPorId, despensa, hoy, queGuarda } from './despensa.js'
import {
  exigir,
  limpio,
  PedidoRechazado,
  revisarEstrellas,
  revisarTexto,
} from './validar.js'

export const MOTIVOS = { falsa: 'Es falsa', ofensiva: 'Es ofensiva' }

function restauranteActivo(id) {
  const restaurante = buscarPorId('restaurantes', id)
  if (restaurante?.estado !== 'ACTIVO') {
    throw new PedidoRechazado('Este local no está disponible en Sabor Express.')
  }
  return restaurante
}

/**
 * Registra que la persona llegó al local. Requiere sesión (RN-01). En la versión 1
 * lo confirma ella misma; el GPS no lo comprueba.
 */
export const confirmarVisita = queGuarda(({ restaurante_id }) => {
  const { id: usuario_id } = exigirSesion()
  restauranteActivo(restaurante_id)
  const deHoy = despensa.visitas.find(
    (visita) =>
      visita.usuario_id === usuario_id &&
      visita.restaurante_id === restaurante_id &&
      visita.fecha === hoy(),
  )
  // Tocar dos veces el botón no crea dos visitas.
  return deHoy ?? agregar('visitas', { restaurante_id, usuario_id, fecha: hoy(), confirmada: true })
})

/** Publica una reseña. Sale verificada solo si hay una visita confirmada (RN-02). */
export const dejarResena = queGuarda(({ restaurante_id, estrellas, comentario }) => {
  const { id: usuario_id } = exigirSesion()
  restauranteActivo(restaurante_id)
  const esSuya = (fila) => fila.usuario_id === usuario_id && fila.restaurante_id === restaurante_id

  if (despensa.resenas.some(esSuya)) {
    throw new PedidoRechazado('Ya dejaste tu reseña de este local.')
  }
  exigir({
    estrellas: revisarEstrellas(estrellas),
    comentario: revisarTexto(comentario, 1000, 'Cuéntanos cómo te fue.'),
  })
  return agregar('resenas', {
    restaurante_id,
    usuario_id,
    estrellas,
    fecha: hoy(),
    comentario: limpio(comentario),
    visita_verificada: despensa.visitas.some((visita) => visita.confirmada && esSuya(visita)),
    estado: 'PUBLICADA',
  })
})

/** Avisa que una reseña es falsa u ofensiva (RF-13). Sigue visible hasta la revisión. */
export const reportarResena = queGuarda(({ resena_id, motivo, detalle }) => {
  const { id: usuario_id } = exigirSesion()
  const resena = buscarPorId('resenas', resena_id)
  if (!resena || resena.estado === 'OCULTA') {
    throw new PedidoRechazado('Esa reseña ya no está publicada.')
  }
  if (resena.usuario_id === usuario_id) {
    throw new PedidoRechazado('No puedes reportar tu propia reseña.')
  }
  const pendiente = despensa.reportes.some(
    (reporte) =>
      reporte.resena_id === resena_id && reporte.usuario_id === usuario_id && !reporte.atendido,
  )
  if (pendiente) throw new PedidoRechazado('Ya reportaste esta reseña. La estamos revisando.')

  exigir({
    motivo: !Object.hasOwn(MOTIVOS, motivo ?? '') && 'Elige un motivo.',
    detalle: limpio(detalle) && revisarTexto(detalle, 180),
  })
  agregar('reportes', {
    resena_id,
    usuario_id,
    motivo: [MOTIVOS[motivo], limpio(detalle)].filter(Boolean).join(': '),
    fecha: hoy(),
    atendido: false,
  })
  // Figura 16: Publicada pasa a Reportada. Si ya está en revisión, se queda así.
  if (resena.estado === 'PUBLICADA') resena.estado = 'REPORTADA'
})
