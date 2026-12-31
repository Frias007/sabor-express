// El camino hasta la API: envía el pedido, espera y, si el servidor duerme, insiste.
//
// Render apaga el servidor gratis a los 15 minutos sin visitas, y encenderlo tarda cerca
// de un minuto. Es como llegar cuando el cocinero viene en camino: el mesonero avisa y
// espera, no le dice al cliente que se vaya.

import { useSyncExternalStore } from 'react'
import { ErrorDeLaApi, leerError } from './errores.js'
import { olvidarSesion, sesionGuardada } from './sesionGuardada.js'

const EN_LA_NUBE = 'https://sabor-express-api-gg2f.onrender.com'

// Al programar, «/api» pasa por Vite hasta el Django de la misma computadora: la API solo
// acepta páginas de Netlify (CORS, ficha 0004).
const API = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? '/api' : EN_LA_NUBE)

const SEGUNDO = 1000
const PACIENCIA = 3 * SEGUNDO // Lo que se espera callado antes de avisar.
const LIMITE = 20 * SEGUNDO // Una consulta sin respuesta se vuelve a pedir.
const LIMITE_DE_ENVIO = 60 * SEGUNDO
const PAUSAS = [1, 2, 3, 5].map((segundos) => segundos * SEGUNDO)
const SIGUE_DESPIERTO = 10 * 60 * SEGUNDO // Menos de los 15 minutos de Render, por si acaso.

let ultimaRespuesta = -Infinity

const estaDespierto = () => Date.now() - ultimaRespuesta < SIGUE_DESPIERTO

// --- El aviso de la pantalla ---

const demorados = new Set()
const oyentes = new Set()
let aviso = null

function revisarAviso() {
  let nuevo = null
  if (demorados.size > 0) {
    if (globalThis.navigator?.onLine === false) nuevo = 'sin-conexion'
    else nuevo = estaDespierto() ? 'lento' : 'despertando'
  }
  if (nuevo === aviso) return
  aviso = nuevo
  for (const avisar of oyentes) avisar()
}

function escuchar(avisar) {
  oyentes.add(avisar)
  return () => oyentes.delete(avisar)
}

export const avisoDelServidor = () => aviso

/** null si todo va bien; si no, «despertando», «lento» o «sin-conexion». */
export const useServidor = () => useSyncExternalStore(escuchar, avisoDelServidor)

// --- Los pedidos ---

/** Nadie contestó: el servidor duerme, no hay internet o se cortó el camino. */
class SinRespuesta extends Error {}

const DORMIDO = [502, 503, 504]

/** Un solo intento. «senal» lo cancela cuando la persona ya se fue de la pantalla. */
async function llamar(metodo, ruta, { cuerpo, token, limite, senal }) {
  const control = new AbortController()
  const cancelar = () => control.abort()
  const reloj = setTimeout(cancelar, limite)
  senal?.addEventListener('abort', cancelar)

  const cabeceras = {}
  if (token) cabeceras.Authorization = `Token ${token}`
  // Un formulario con una foto va tal cual: el navegador le pone su propia cabecera.
  const esFormulario = cuerpo instanceof FormData
  if (cuerpo !== undefined && !esFormulario) cabeceras['Content-Type'] = 'application/json'

  try {
    const respuesta = await fetch(API + ruta, {
      method: metodo,
      headers: cabeceras,
      body: esFormulario ? cuerpo : JSON.stringify(cuerpo),
      signal: control.signal,
    })
    const texto = await respuesta.text()
    let datos = null
    try {
      datos = texto ? JSON.parse(texto) : null
    } catch {
      // Una página en vez de JSON: si dice que todo salió bien, no la mandó Django.
      if (respuesta.ok) throw new SinRespuesta()
    }
    // Un 503 con explicación sí es de Django: falla el servicio de las fotos, no él.
    if (DORMIDO.includes(respuesta.status) && !datos?.detail) throw new SinRespuesta()
    ultimaRespuesta = Date.now()
    if (!respuesta.ok) throw leerError(respuesta.status, datos)
    return datos
  } catch (error) {
    if (error instanceof ErrorDeLaApi) throw error
    throw new SinRespuesta()
  } finally {
    clearTimeout(reloj)
    senal?.removeEventListener('abort', cancelar)
  }
}

/** Espera un rato, o hasta que cancelen el pedido. */
const pausar = (tiempo, senal) =>
  new Promise((seguir) => {
    setTimeout(seguir, tiempo)
    senal?.addEventListener('abort', seguir, { once: true })
  })

/** Antes de guardar algo se comprueba que haya alguien en la cocina. */
async function despertar(senal) {
  if (!estaDespierto()) await pedir('GET', '/salud', { senal, token: null })
}

/**
 * Envía un pedido y responde con los datos, o lanza un ErrorDeLaApi.
 *
 * Si nadie contesta, insiste hasta lograrlo. Solo se insiste con lo que se puede repetir
 * sin daño: consultar, dejar algo guardado (PUT) o quitarlo (DELETE). Un POST repetido
 * crearía dos recetas; por eso primero se despierta al servidor y se envía una sola vez.
 */
export async function pedir(metodo, ruta, opciones = {}) {
  const { cuerpo, senal, repetible = metodo !== 'POST' } = opciones
  const espera = {}
  const avisar = () => {
    demorados.add(espera)
    revisarAviso()
  }
  const reloj = setTimeout(avisar, PACIENCIA)

  try {
    if (!repetible) await despertar(senal)
    for (let intento = 0; ; intento += 1) {
      const token = 'token' in opciones ? opciones.token : sesionGuardada()?.token
      try {
        const limite = repetible ? LIMITE : LIMITE_DE_ENVIO
        return await llamar(metodo, ruta, { cuerpo, token, limite, senal })
      } catch (error) {
        senal?.throwIfAborted()
        if (error instanceof ErrorDeLaApi) {
          if (error.estado !== 401 || !token) throw error
          // El token ya no abre nada: se borra y se sigue como visitante.
          if (sesionGuardada()?.token === token) olvidarSesion()
          if (metodo !== 'GET') throw error
          continue
        }
        if (!repetible) {
          throw new ErrorDeLaApi(
            'Se cortó la conexión. Puede que sí se haya guardado: revisa antes de enviarlo otra vez.',
          )
        }
        avisar()
        await pausar(PAUSAS[Math.min(intento, PAUSAS.length - 1)], senal)
        senal?.throwIfAborted()
      }
    }
  } finally {
    clearTimeout(reloj)
    demorados.delete(espera)
    revisarAviso()
  }
}
