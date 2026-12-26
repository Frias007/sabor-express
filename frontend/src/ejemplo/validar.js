// Revisa lo que llega antes de guardarlo (RNF-08). La API hará lo mismo: el
// mesonero puede equivocarse, así que el cocinero siempre vuelve a mirar el pedido.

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

/**
 * Lee un número positivo escrito con coma o con punto y lo devuelve con dos
 * decimales, como numeric(…, 2) en PostgreSQL. Si no es válido, responde null.
 */
export function leerDecimal(texto, maximo = 99_999_999) {
  const escrito = String(texto ?? '').trim()
  // En Venezuela el punto separa los miles: «1.500,50». Con coma, los puntos sobran.
  const normal = escrito.includes(',') ? escrito.replaceAll('.', '').replace(',', '.') : escrito
  if (!/^\d+(\.\d{1,2})?$/.test(normal)) return null
  const numero = Number(normal)
  return numero > 0 && numero <= maximo ? numero.toFixed(2) : null
}
