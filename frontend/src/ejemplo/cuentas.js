// Cuentas, sesión y favoritos (RF-10, RF-14 y RF-25).

import { CUENTAS_DE_EJEMPLO } from './datos/usuarios.js'
import { agregar, buscarPorId, despensa, queGuarda, quitar } from './despensa.js'
import { exigir, limpio, PedidoRechazado, revisarTexto } from './validar.js'

const LETRAS_DE_LA_CLAVE = 8

/** Lo que la app puede saber de una persona: nunca su clave. */
function presentar(usuario) {
  if (!usuario) return null
  return { ...usuario, region: buscarPorId('regiones', usuario.region_id) }
}

/** Quién está usando la app, o null si es un visitante. */
export const obtenerSesion = () => presentar(buscarPorId('usuarios', despensa.sesion))

/** Rechaza el pedido si no hay sesión (RN-01). */
export function exigirSesion() {
  const usuario = buscarPorId('usuarios', despensa.sesion)
  if (!usuario) throw new PedidoRechazado('Inicia sesión para continuar.')
  return usuario
}

/** Rechaza el pedido si la persona no tiene ese rol (RNF-06). */
export function exigirRol(rol) {
  const usuario = exigirSesion()
  if (usuario.rol !== rol) throw new PedidoRechazado('Tu cuenta no tiene permiso para hacer esto.')
  return usuario
}

const correoLimpio = (correo) => limpio(correo).toLowerCase()

const revisarClave = (clave) =>
  String(clave ?? '').length < LETRAS_DE_LA_CLAVE &&
  `La contraseña lleva ${LETRAS_DE_LA_CLAVE} caracteres o más.`

const buscarCorreo = (correo) =>
  despensa.usuarios.find((usuario) => usuario.correo === correoLimpio(correo))

/** Crea la cuenta y deja la sesión iniciada. La clave se revisa, pero no se guarda. */
export const registrarse = queGuarda(({ nombre, correo, clave, region_id }) => {
  exigir({
    nombre: revisarTexto(nombre, 100, 'Escribe tu nombre.'),
    correo:
      revisarTexto(correo, 120, 'Escribe tu correo.') ||
      (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio(correo)) &&
        'Revisa el correo: debe verse como nombre@correo.com.') ||
      (buscarCorreo(correo) && 'Ya hay una cuenta con ese correo. Inicia sesión.'),
    clave: revisarClave(clave),
    region_id: !buscarPorId('regiones', region_id) && 'Elige tu estado.',
  })
  const usuario = agregar('usuarios', {
    nombre: limpio(nombre),
    correo: correoLimpio(correo),
    rol: 'USUARIO',
    region_id,
  })
  despensa.sesion = usuario.id
  return presentar(usuario)
})

/**
 * Entra con correo y contraseña. El prototipo no guarda contraseñas, así que no
 * puede comprobarlas; la pantalla lo avisa. En la Fase 3 lo hace Django.
 */
export const iniciarSesion = queGuarda(({ correo, clave }) => {
  const usuario = buscarCorreo(correo)
  exigir({
    correo:
      revisarTexto(correo, 120, 'Escribe tu correo.') ||
      (!usuario && 'No conseguimos una cuenta con ese correo.'),
    clave: revisarClave(clave),
  })
  despensa.sesion = usuario.id
  return presentar(usuario)
})

export const cuentasDeEjemplo = () =>
  CUENTAS_DE_EJEMPLO.map((id) => presentar(buscarPorId('usuarios', id)))

/** Atajo del prototipo para probar cada rol de un toque. */
export const entrarComoEjemplo = queGuarda(({ id }) => {
  if (!CUENTAS_DE_EJEMPLO.includes(id)) throw new PedidoRechazado('Esa cuenta no es de ejemplo.')
  despensa.sesion = id
  return obtenerSesion()
})

export const cerrarSesion = queGuarda(() => {
  despensa.sesion = null
})

/** Marca o desmarca un restaurante como favorito (RF-14). */
export const cambiarFavorito = queGuarda(({ restaurante_id, guardar }) => {
  const { id: usuario_id } = exigirSesion()
  quitar(
    'favoritos',
    (fila) => fila.usuario_id === usuario_id && fila.restaurante_id === restaurante_id,
  )
  if (guardar) despensa.favoritos.push({ usuario_id, restaurante_id })
})
