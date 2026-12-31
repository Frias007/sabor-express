// La ventanilla de los paneles de gestión, que todavía atiende la cocina de ejemplo.
//
// Las demás pantallas ya hablan con Django (api.js). Los paneles se conectan en el
// Hilo 10, y entonces este archivo y la carpeta «ejemplo» se borran.

import * as administradores from '../ejemplo/administradores.js'
import * as cocina from '../ejemplo/cocina.js'
import * as cuentas from '../ejemplo/cuentas.js'
import * as duenos from '../ejemplo/duenos.js'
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

// Lo que los paneles comparten con otras pantallas
export const obtenerCategorias = consulta(cocina.listarCategorias)
export const obtenerRegiones = consulta(cocina.listarRegiones)
export const obtenerResenas = consulta(cocina.resenasDe)
export const obtenerTasa = consulta(cocina.tasaVigente)
export const obtenerSesionDeEjemplo = consulta(cuentas.obtenerSesion)
export const obtenerCuentasDeEjemplo = consulta(cuentas.cuentasDeEjemplo)
export const entrarComoEjemplo = cambio(cuentas.entrarComoEjemplo)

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
