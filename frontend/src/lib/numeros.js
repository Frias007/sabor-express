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
