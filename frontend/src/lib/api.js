// La ventanilla: el único lugar por donde las pantallas piden datos.
//
// Hoy responde la cocina de ejemplo. En la Fase 4 cada función hará un fetch a la
// API de Django y las pantallas no tendrán que cambiar. Por eso todas son
// «async», aunque hoy la respuesta sea inmediata.

import * as administradores from '../ejemplo/administradores.js'
import * as cocina from '../ejemplo/cocina.js'
import * as cuentas from '../ejemplo/cuentas.js'
import * as duenos from '../ejemplo/duenos.js'
import * as opiniones from '../ejemplo/opiniones.js'
import * as recetario from '../ejemplo/recetario.js'
import { avisarCambio } from './cambios.js'

// Todo viaja como copia, igual que en internet: si una pantalla cambia lo que
// recibió, la despensa no se entera.
const atender = (accion, pedido) => structuredClone(accion(structuredClone(pedido)))

/** Consulta: solo trae datos (GET). */
const consulta = (accion) => async (pedido) => atender(accion, pedido)

/** Cambio: guarda algo (POST, PUT o DELETE) y avisa para refrescar la pantalla. */
const cambio = (accion) => async (pedido) => {
  const respuesta = atender(accion, pedido)
  avisarCambio()
  return respuesta
}

// Restaurantes (RF-01 a RF-09)
/** Futuro GET /restaurantes, con el texto, los filtros y el orden. */
export const buscarRestaurantes = consulta(cocina.buscarRestaurantes)
export const obtenerTop = consulta(cocina.topDeLugares)
/** Futuro GET /restaurantes/{id}, con la distancia (Figura 18). */
export const obtenerRestaurante = consulta(cocina.obtenerRestaurante)
export const obtenerResenas = consulta(cocina.resenasDe)
export const obtenerCategorias = consulta(cocina.listarCategorias)
export const obtenerTasa = consulta(cocina.tasaVigente)

// Cuenta (RF-10, RF-14 y RF-25)
export const obtenerRegion = consulta(cocina.obtenerRegion)
export const obtenerRegiones = consulta(cocina.listarRegiones)
export const obtenerSesion = consulta(cuentas.obtenerSesion)
export const obtenerCuentasDeEjemplo = consulta(cuentas.cuentasDeEjemplo)
export const registrarse = cambio(cuentas.registrarse)
export const iniciarSesion = cambio(cuentas.iniciarSesion)
export const entrarComoEjemplo = cambio(cuentas.entrarComoEjemplo)
export const cerrarSesion = cambio(cuentas.cerrarSesion)
export const obtenerFavoritos = consulta(cocina.misFavoritos)
export const cambiarFavorito = cambio(cuentas.cambiarFavorito)

// Visitas, reseñas y reportes (RF-11 a RF-13)
/** Futuro POST /visitas (Figura 18). */
export const confirmarVisita = cambio(opiniones.confirmarVisita)
export const dejarResena = cambio(opiniones.dejarResena)
export const reportarResena = cambio(opiniones.reportarResena)

// Recetas (RF-15 a RF-18)
export const buscarRecetas = consulta(recetario.buscarRecetas)
/** Futuro GET /recetas/por-ingredientes (Figura 17). */
export const buscarPorIngredientes = consulta(recetario.buscarPorIngredientes)
export const obtenerReceta = consulta(recetario.obtenerReceta)
export const obtenerCategoriasDeReceta = consulta(recetario.listarCategoriasDeReceta)
export const obtenerIngredientes = consulta(recetario.listarIngredientes)
export const obtenerMisRecetas = consulta(recetario.misRecetas)
export const obtenerRecetasGuardadas = consulta(recetario.misRecetasGuardadas)
export const publicarReceta = cambio(recetario.publicarReceta)
export const cambiarGuardada = cambio(recetario.cambiarGuardada)
export const valorarReceta = cambio(recetario.valorarReceta)

// Panel del dueño (RF-19 a RF-21)
export const obtenerMisLocales = consulta(duenos.misLocales)
export const obtenerLocalesSinDueno = consulta(duenos.localesSinDueno)
export const registrarLocal = cambio(duenos.registrarLocal)
export const reclamarLocal = cambio(duenos.reclamarLocal)
export const actualizarLocal = cambio(duenos.actualizarLocal)
export const guardarHorario = cambio(duenos.guardarHorario)
export const guardarFotos = cambio(duenos.guardarFotos)
export const guardarPlato = cambio(duenos.guardarPlato)
export const quitarPlato = cambio(duenos.quitarPlato)
export const responderResena = cambio(duenos.responderResena)

// Panel del administrador (RF-22 a RF-24)
export const obtenerRestaurantesPorRevisar = consulta(administradores.restaurantesPorRevisar)
export const cambiarEstadoDelLocal = cambio(administradores.cambiarEstadoDelLocal)
export const decidirReclamo = cambio(administradores.decidirReclamo)
export const obtenerResenasReportadas = consulta(administradores.resenasReportadas)
export const revisarResena = cambio(administradores.revisarResena)
export const decidirResena = cambio(administradores.decidirResena)
export const obtenerTasas = consulta(administradores.historialDeTasas)
export const registrarTasa = cambio(administradores.registrarTasa)
export const obtenerCategoriasConUso = consulta(administradores.categoriasConUso)
export const guardarCategoria = cambio(administradores.guardarCategoria)
export const quitarCategoria = cambio(administradores.quitarCategoria)
export const obtenerRecetasParaMarcar = consulta(administradores.recetasParaMarcar)
export const marcarTipica = cambio(administradores.marcarTipica)
export const guardarRegion = cambio(administradores.guardarRegion)
