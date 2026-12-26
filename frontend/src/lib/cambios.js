import { useSyncExternalStore } from 'react'

// Un timbre: cada vez que algo se guarda, suena, y las consultas que están en
// pantalla se vuelven a pedir. Así, al dejar una reseña, la nota cambia sola.

let version = 0
const oyentes = new Set()

export function avisarCambio() {
  version += 1
  for (const avisar of oyentes) avisar()
}

function escuchar(avisar) {
  oyentes.add(avisar)
  return () => oyentes.delete(avisar)
}

/** Número que aumenta con cada cambio guardado. */
export const useVersion = () => useSyncExternalStore(escuchar, () => version)
