// Avisar cuando se publica una versión nueva mientras la app sigue abierta.
//
// Quien cierra la app y la vuelve a abrir ya recibe la última versión (sw.js pide la página
// a internet). El que se queda atrás es quien la deja abierta de fondo, como pasa en el
// teléfono. Es como un menú impreso: hay que pedirle al mesonero el de hoy.

import { useSyncExternalStore } from 'react'

const MINUTO = 60 * 1000
const ENTRE_REVISIONES = MINUTO // Para no preguntar cada vez que se cambia de app.
const CADA_CUANTO = 15 * MINUTO // Si la app se queda abierta y a la vista.

/** Los programas y estilos que nombra una página. Cambian de nombre al cambiar por dentro. */
export function archivosDe(pagina) {
  return [...new Set(pagina.match(/\/assets\/[\w.-]+\.(?:js|css)/g))]
}

/** Si la página publicada usa algún archivo que esta no tiene, es otra versión. */
export function esOtraVersion(publicada, enUso) {
  return archivosDe(publicada).some((archivo) => !enUso.includes(archivo))
}

let hayNueva = false
let ultimaRevision = 0
const oyentes = new Set()

/** Compara la página abierta con la publicada. Sin internet no dice nada: ya habrá otra vez. */
export async function revisarVersion(ahora = Date.now()) {
  if (hayNueva || ahora - ultimaRevision < ENTRE_REVISIONES) return
  ultimaRevision = ahora
  try {
    const respuesta = await fetch('/', { cache: 'no-store' })
    if (!respuesta.ok) return
    if (!esOtraVersion(await respuesta.text(), archivosDe(document.documentElement.outerHTML))) {
      return
    }
  } catch {
    return
  }
  hayNueva = true
  for (const avisar of oyentes) avisar()
}

/** Revisa al volver a la app y, si se queda abierta, cada cierto tiempo. */
export function vigilarVersion() {
  ultimaRevision = Date.now() // Recién abierta, ya es la última.
  const revisar = () => {
    if (document.visibilityState === 'visible') revisarVersion()
  }
  document.addEventListener('visibilitychange', revisar)
  setInterval(revisar, CADA_CUANTO)
  window.addEventListener('vite:preloadError', recargarUnaVez)
}

/**
 * Los paneles y el mapa se bajan al entrar. Si ya se publicó otra versión, el archivo de antes
 * no existe y la pantalla quedaría en blanco: se recarga y listo, porque ahí nadie ha escrito
 * nada todavía. Una sola vez por minuto, para no dar vueltas si el problema es otro.
 */
function recargarUnaVez() {
  const ultima = Number(sessionStorage.getItem('recarga')) || 0
  if (Date.now() - ultima < MINUTO) return
  sessionStorage.setItem('recarga', Date.now())
  window.location.reload()
}

function escuchar(avisar) {
  oyentes.add(avisar)
  return () => oyentes.delete(avisar)
}

export const hayVersionNueva = () => hayNueva

export const useVersionNueva = () => useSyncExternalStore(escuchar, hayVersionNueva)
