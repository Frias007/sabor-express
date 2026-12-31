// La ventanilla: el único lugar por donde las pantallas piden datos a Django.
//
// Cada función es un pedido de la API REST (la lista está en backend/README.md). Una
// consulta recibe lo que se busca y una señal para cancelarla; un cambio recibe los datos
// que se guardan.

import { avisarCambio } from './cambios.js'
import { marcarLocal, marcarTasa } from './demo.js'
import { ErrorDeLaApi } from './errores.js'
import { leerDecimal } from './numeros.js'
import { pedir } from './servidor.js'
import {
  actualizarUsuario,
  guardarSesion,
  olvidarSesion,
  sesionGuardada,
} from './sesionGuardada.js'
import { ayudaAElegir, enOrdenDeComida } from './tiposDeComida.js'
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

const consultarTipos = async (ruta, senal) => enOrdenDeComida(await consultar(ruta, senal))

/** Un local listo para mostrar: dice si es de ejemplo y trae sus tipos de comida en orden. */
const prepararLocal = (local) =>
  marcarLocal({ ...local, categorias: enOrdenDeComida(local.categorias) })

// No existe o ya no se puede: alguien lo cambió antes y la pantalla quedó vieja.
const QUEDO_VIEJA = [404, 409]

/** Guarda algo y avisa, para que lo que está en pantalla se vuelva a pedir. */
async function guardar(metodo, ruta, opciones) {
  try {
    const respuesta = await pedir(metodo, ruta, opciones)
    avisarCambio()
    return respuesta
  } catch (error) {
    if (error instanceof ErrorDeLaApi && QUEDO_VIEJA.includes(error.estado)) avisarCambio()
    throw error
  }
}

/** Marca o desmarca: PUT lo deja guardado y DELETE lo quita. */
const alternar = (ruta, guardado) => guardar(guardado ? 'PUT' : 'DELETE', ruta)

// --- Restaurantes (RF-01 a RF-09) ---

export async function buscarRestaurantes({ punto, texto, ...filtros }, senal) {
  const ruta = conDatos('/restaurantes', { q: texto, ...filtros, ...desde(punto) })
  return (await consultar(ruta, senal)).map(prepararLocal)
}

export async function obtenerTop({ punto, cantidad }, senal) {
  const ruta = conDatos('/restaurantes/top', { cantidad, ...desde(punto) })
  return (await consultar(ruta, senal)).map(prepararLocal)
}

export async function obtenerRestaurante({ id, punto }, senal) {
  return prepararLocal(await consultar(conDatos(`/restaurantes/${id}`, desde(punto)), senal))
}

export const obtenerResenas = ({ id }, senal) => consultar(`/restaurantes/${id}/resenas`, senal)

export const obtenerCategorias = (_, senal) => consultarTipos('/categorias', senal)

/**
 * Las que llevan botón en el Inicio y en Restaurantes: las que hoy vende algún local, para no
 * llevar a una lista vacía, y que ayudan a elegir.
 */
export const obtenerCategoriasParaFiltrar = async (_, senal) =>
  (await obtenerCategorias(_, senal)).filter((tipo) => tipo.locales !== 0 && ayudaAElegir(tipo))

export const obtenerTasa = async (_, senal) => marcarTasa(await consultar('/tasa', senal))

// --- Cuenta (RF-10, RF-14 y RF-25) ---

export const obtenerRegiones = (_, senal) => consultar('/regiones', senal)

export const obtenerSaludo = (_, senal) => consultar('/saludo', senal)

/**
 * Le pregunta a Django quién es la persona y qué rol tiene ahora. Si el token ya no sirve,
 * servidor.js lo borra: aquí no hay nada más que hacer.
 */
export const actualizarSesion = () => pedir('GET', '/sesion').then(actualizarUsuario, () => {})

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
  return (await consultar(conDatos('/favoritos', desde(punto)), senal)).map(prepararLocal)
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

export const obtenerCategoriasDeReceta = (_, senal) =>
  consultarTipos('/recetas/categorias', senal)

export const obtenerIngredientes = (_, senal) => consultar('/ingredientes', senal)

export const obtenerMisRecetas = (_, senal) => consultar('/recetas/mias', senal)

export const obtenerRecetasGuardadas = (_, senal) => consultar('/recetas/guardadas', senal)

/** Django espera los números con punto. Si no se entiende, va tal cual y él dice cuál es. */
const conPunto = (numero) => leerDecimal(numero) ?? numero

export const publicarReceta = ({ ingredientes, ...receta }) =>
  guardar('POST', '/recetas', {
    cuerpo: {
      ...receta,
      ingredientes: ingredientes.map((uno) => ({ ...uno, cantidad: conPunto(uno.cantidad) })),
    },
  })

export const cambiarGuardada = ({ receta_id, guardar: guardado }) =>
  alternar(`/recetas/guardadas/${receta_id}`, guardado)

export const valorarReceta = ({ receta_id, ...cuerpo }) =>
  guardar('POST', `/recetas/${receta_id}/valoraciones`, { cuerpo })

// --- Panel del dueño (RF-19 a RF-21) ---

export const obtenerMisLocales = (_, senal) => consultar('/restaurantes/mios', senal)

export const obtenerLocalesSinDueno = (_, senal) => consultar('/restaurantes/sin-dueno', senal)

/** Al registrar o reclamar, Django le da a la cuenta el rol de dueño: la app se entera aquí. */
async function pedirSerDueno(ruta, cuerpo) {
  const respuesta = await guardar('POST', ruta, { cuerpo })
  await actualizarSesion()
  return respuesta
}

export const registrarLocal = (cuerpo) => pedirSerDueno('/restaurantes', cuerpo)

export const reclamarLocal = ({ restaurante_id, ...cuerpo }) =>
  pedirSerDueno(`/restaurantes/${restaurante_id}/reclamos`, cuerpo)

export const actualizarLocal = ({ id, ...cuerpo }) =>
  guardar('PUT', `/restaurantes/${id}`, { cuerpo })

export const guardarHorario = ({ restaurante_id, ...cuerpo }) =>
  guardar('PUT', `/restaurantes/${restaurante_id}/horario`, { cuerpo })

/** Con «id» cambia el plato; sin él, lo agrega. */
export const guardarPlato = ({ id, restaurante_id, precio_usd, ...plato }) =>
  guardar(
    id ? 'PUT' : 'POST',
    `/restaurantes/${restaurante_id}/productos${id ? `/${id}` : ''}`,
    { cuerpo: { ...plato, precio_usd: conPunto(precio_usd) } },
  )

export const quitarPlato = ({ id, restaurante_id }) =>
  guardar('DELETE', `/restaurantes/${restaurante_id}/productos/${id}`)

/** La foto es un archivo: viaja en un formulario, no en JSON. */
export function subirFoto({ restaurante_id, foto }) {
  const cuerpo = new FormData()
  cuerpo.append('foto', foto, 'foto.jpg')
  return guardar('POST', `/restaurantes/${restaurante_id}/fotos`, { cuerpo })
}

/** «fotos» lleva los id de todas, en el orden nuevo. */
export const ordenarFotos = ({ restaurante_id, fotos }) =>
  guardar('PUT', `/restaurantes/${restaurante_id}/fotos`, { cuerpo: { fotos } })

export const quitarFoto = ({ restaurante_id, id }) =>
  guardar('DELETE', `/restaurantes/${restaurante_id}/fotos/${id}`)

export const responderResena = ({ resena_id, ...cuerpo }) =>
  guardar('POST', `/resenas/${resena_id}/respuesta`, { cuerpo })

// --- Panel del administrador (RF-22 a RF-24) ---

export async function obtenerRestaurantesPorRevisar(_, senal) {
  const { restaurantes, reclamos } = await consultar('/administracion/restaurantes', senal)
  return { restaurantes: restaurantes.map(prepararLocal), reclamos }
}

/** Pasa un local, un reclamo o una reseña a otro estado (Figuras 15 y 16). */
const cambiarEstado =
  (lista) =>
  ({ id, estado }) =>
    guardar('PUT', `/administracion/${lista}/${id}/estado`, { cuerpo: { estado } })

export const cambiarEstadoDelLocal = cambiarEstado('restaurantes')
export const cambiarEstadoDelReclamo = cambiarEstado('reclamos')
export const cambiarEstadoDeLaResena = cambiarEstado('resenas')

export const obtenerResenasReportadas = (_, senal) => consultar('/administracion/resenas', senal)

export const obtenerTasas = (_, senal) => consultar('/administracion/tasas', senal)

// Django guarda una sola tasa por día: enviarla dos veces deja lo mismo.
export const registrarTasa = ({ valor_bs }) =>
  guardar('POST', '/administracion/tasas', {
    cuerpo: { valor_bs: conPunto(valor_bs) },
    repetible: true,
  })

export async function obtenerCategoriasConUso(_, senal) {
  const { restaurantes, recetas } = await consultar('/administracion/categorias', senal)
  return { restaurantes: enOrdenDeComida(restaurantes), recetas: enOrdenDeComida(recetas) }
}

/** Con «id» le cambia el nombre; sin él, la agrega. «lista» es «restaurantes» o «recetas». */
export const guardarCategoria = ({ lista, id, nombre }) =>
  guardar(id ? 'PUT' : 'POST', `/administracion/categorias/${lista}${id ? `/${id}` : ''}`, {
    cuerpo: { nombre },
  })

export const quitarCategoria = ({ lista, id }) =>
  guardar('DELETE', `/administracion/categorias/${lista}/${id}`)

export const obtenerRecetasParaMarcar = (_, senal) => consultar('/administracion/recetas', senal)

export const marcarTipica = ({ id, es_tipica }) =>
  guardar('PUT', `/administracion/recetas/${id}`, { cuerpo: { es_tipica } })

/** Con «id» cambia el estado o su saludo; sin él, lo agrega. */
export const guardarRegion = ({ id, estado, saludo }) =>
  guardar(id ? 'PUT' : 'POST', `/administracion/regiones${id ? `/${id}` : ''}`, {
    cuerpo: { estado, saludo },
  })
