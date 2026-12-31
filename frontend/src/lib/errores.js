/**
 * Un pedido que la API no pudo cumplir. «message» se le muestra a la persona, «estado»
 * es el código de la respuesta (404: no existe) y «campos» dice qué corregir en un
 * formulario: { correo: '…' }.
 */
export class ErrorDeLaApi extends Error {
  constructor(mensaje, { estado = null, campos = null } = {}) {
    super(mensaje)
    this.name = 'ErrorDeLaApi'
    this.estado = estado
    this.campos = campos
  }
}

const ALGO_FALLO = 'Algo falló de nuestro lado. Intenta otra vez en un momento.'

const primero = (mensaje) => (Array.isArray(mensaje) ? mensaje[0] : mensaje)

/**
 * Traduce la respuesta de Django. Llega de dos formas: { detail: '…' }, un aviso general,
 * o { correo: ['…'], clave: ['…'] }, un aviso por cada dato que no vale.
 */
export function leerError(estado, cuerpo) {
  const explicado = estado === 503 && cuerpo?.detail
  if ((estado >= 500 && !explicado) || cuerpo === null || typeof cuerpo !== 'object') {
    return new ErrorDeLaApi(estado === 404 ? 'No lo conseguimos.' : ALGO_FALLO, { estado })
  }
  if (cuerpo.detail) return new ErrorDeLaApi(primero(cuerpo.detail), { estado })
  if (cuerpo.non_field_errors) {
    return new ErrorDeLaApi(primero(cuerpo.non_field_errors), { estado })
  }
  const campos = Object.fromEntries(
    Object.entries(cuerpo).map(([campo, mensajes]) => [campo, primero(mensajes)]),
  )
  return new ErrorDeLaApi('Revisa los datos marcados.', { estado, campos })
}
