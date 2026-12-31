// La ventanilla: el único lugar por donde las pantallas piden datos a Django.
//
// Cada función es un pedido de la API REST (la lista está en backend/README.md). Una
// consulta recibe lo que se busca y una señal para cancelarla; un cambio recibe los datos
// que se guardan. Los paneles de gestión usan apiDeGestion.js hasta el Hilo 10.

import { avisarCambio } from './cambios.js'
import { marcarLocal, marcarTasa } from './demo.js'
import { leerDecimal } from './numeros.js'
import { pedir } from './servidor.js'
import { guardarSesion, olvidarSesion, sesionGuardada } from './sesionGuardada.js'
import { CENTRO_DE_BARINAS } from './ubicacion.js'

/** ('/restaurantes', { q: 'pizza', abierto: true }) → «/restaurantes?q=pizza&abierto=1». */
export function conDatos(ruta, datos) {
  const parametros = new URLSearchParams()
  for (const [nombre, valor] of Object.entries(datos)) {
    if (valor) parametros.set(nombre, valor === true ? '1' : valor)
  }
  return parametros.size > 0 ? `${ruta}?${parametros}` : ruta
}

/**
 * Desde dónde se mide. Sin permiso no se envía nada, y Django mide desde la Plaza Bolívar.
 * Con permiso va redondeado a tres decimales, más o menos una cuadra: alcanza para decir
 * «a 2,4 km» y no revela la casa de nadie (RNF-07).
 */
function desde(punto) {
  if (!punto || punto === CENTRO_DE_BARINAS) return {}
  return { lat: punto.lat.toFixed(3), lng: punto.lng.toFixed(3) }
}

const consultar = (ruta, senal) => pedir('GET', ruta, { senal })

/** Guarda algo y avisa, para que lo que está en pantalla se vuelva a pedir. */
async function guardar(metodo, ruta, opciones) {
  const respuesta = await pedir(metodo, ruta, opciones)
  avisarCambio()
  return respuesta
}

/** Marca o desmarca: PUT lo deja guardado y DELETE lo quita. */
const alternar = (ruta, guardado) => guardar(guardado ? 'PUT' : 'DELETE', ruta)

// --- Restaurantes (RF-01 a RF-09) ---

export async function buscarRestaurantes({ punto, texto, ...filtros }, senal) {
  const ruta = conDatos('/restaurantes', { q: texto, ...filtros, ...desde(punto) })
  return (await consultar(ruta, senal)).map(marcarLocal)
}

export async function obtenerTop({ punto, cantidad }, senal) {
  const ruta = conDatos('/restaurantes/top', { cantidad, ...desde(punto) })
  return (await consultar(ruta, senal)).map(marcarLocal)
}

export async function obtenerRestaurante({ id, punto }, senal) {
  return marcarLocal(await consultar(conDatos(`/restaurantes/${id}`, desde(punto)), senal))
}

export const obtenerResenas = ({ id }, senal) => consultar(`/restaurantes/${id}/resenas`, senal)

export const obtenerCategorias = (_, senal) => consultar('/categorias', senal)

export const obtenerTasa = async (_, senal) => marcarTasa(await consultar('/tasa', senal))

// --- Cuenta (RF-10, RF-14 y RF-25) ---

export const obtenerRegiones = (_, senal) => consultar('/regiones', senal)

export const obtenerSaludo = (_, senal) => consultar('/saludo', senal)

export const obtenerSesion = () => pedir('GET', '/sesion')

// Mientras Django borra el token viejo, nadie entra: es uno por cuenta, y borrarlo después
// cerraría también la sesión nueva.
let cierre = Promise.resolve()

async function entrar(ruta, cuerpo, opciones) {
  await cierre
  const { token, usuario } = await pedir('POST', ruta, { cuerpo, token: null, ...opciones })
  guardarSesion({ token, usuario })
  return usuario
}

export const registrarse = (datos) => entrar('/cuentas', datos)

export const iniciarSesion = (datos) => entrar('/sesion', datos, { repetible: true })

/** La app olvida el token enseguida; Django lo borra apenas conteste. */
export function cerrarSesion() {
  const token = sesionGuardada()?.token
  if (!token) return
  olvidarSesion()
  // Si responde un error es que el token ya no existía, que es lo que se quería.
  cierre = pedir('DELETE', '/sesion', { token }).catch(() => {})
}

export async function obtenerFavoritos({ punto }, senal) {
  return (await consultar(conDatos('/favoritos', desde(punto)), senal)).map(marcarLocal)
}

export const cambiarFavorito = ({ restaurante_id, guardar: guardado }) =>
  alternar(`/favoritos/${restaurante_id}`, guardado)

// --- Visitas, reseñas y reportes (RF-11 a RF-13) ---

// Confirmar dos veces el mismo día es una sola visita: se puede repetir sin daño.
export const confirmarVisita = ({ restaurante_id }) =>
  guardar('POST', '/visitas', { cuerpo: { restaurante_id }, repetible: true })

export const dejarResena = ({ restaurante_id, ...cuerpo }) =>
  guardar('POST', `/restaurantes/${restaurante_id}/resenas`, { cuerpo })

export const reportarResena = ({ resena_id, ...cuerpo }) =>
  guardar('POST', `/resenas/${resena_id}/reportes`, { cuerpo })

// --- Recetas (RF-15 a RF-18) ---

export const buscarRecetas = ({ texto, categoria }, senal) =>
  consultar(conDatos('/recetas', { q: texto, categoria }), senal)

export const buscarPorIngredientes = ({ tengo }, senal) =>
  consultar(conDatos('/recetas/por-ingredientes', { tengo: tengo.join(',') }), senal)

export const obtenerReceta = ({ id }, senal) => consultar(`/recetas/${id}`, senal)

export const obtenerCategoriasDeReceta = (_, senal) => consultar('/recetas/categorias', senal)

export const obtenerIngredientes = (_, senal) => consultar('/ingredientes', senal)

export const obtenerMisRecetas = (_, senal) => consultar('/recetas/mias', senal)

export const obtenerRecetasGuardadas = (_, senal) => consultar('/recetas/guardadas', senal)

/** Django espera la cantidad con punto. Si no se entiende, va tal cual y él dice cuál es. */
const conPunto = (ingrediente) => ({
  ...ingrediente,
  cantidad: leerDecimal(ingrediente.cantidad) ?? ingrediente.cantidad,
})

export const publicarReceta = ({ ingredientes, ...receta }) =>
  guardar('POST', '/recetas', {
    cuerpo: { ...receta, ingredientes: ingredientes.map(conPunto) },
  })

export const cambiarGuardada = ({ receta_id, guardar: guardado }) =>
  alternar(`/recetas/guardadas/${receta_id}`, guardado)

export const valorarReceta = ({ receta_id, ...cuerpo }) =>
  guardar('POST', `/recetas/${receta_id}/valoraciones`, { cuerpo })
