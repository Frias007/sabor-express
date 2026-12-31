// Revisa lo que llega antes de guardarlo (RNF-08). La API hará lo mismo: el
// mesonero puede equivocarse, así que el cocinero siempre vuelve a mirar el pedido.

export { leerDecimal } from '../lib/numeros.js'

/** Pedido que no se puede cumplir. «campos» dice qué corregir: { correo: '…' }. */
export class PedidoRechazado extends Error {
  constructor(mensaje, campos = null) {
    super(mensaje)
    this.name = 'PedidoRechazado'
    this.campos = campos
  }
}

/** Recibe { campo: mensaje o falso } y rechaza el pedido si quedó algún mensaje. */
export function exigir(revisiones) {
  const campos = Object.fromEntries(Object.entries(revisiones).filter(([, mensaje]) => mensaje))
  if (Object.keys(campos).length > 0) {
    throw new PedidoRechazado('Revisa los datos marcados.', campos)
  }
}

export const limpio = (texto) => String(texto ?? '').trim().replace(/[^\S\n]+/g, ' ')

/** Mensaje si el texto falta o es más largo que su columna. */
export function revisarTexto(texto, maximo, siFalta) {
  if (!limpio(texto)) return siFalta
  return limpio(texto).length > maximo && `Usa ${maximo} letras o menos.`
}

export const revisarEstrellas = (estrellas) =>
  !(Number.isInteger(estrellas) && estrellas >= 1 && estrellas <= 5) && 'Elige de 1 a 5 estrellas.'
