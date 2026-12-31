// Dónde queda la sesión: el token y los datos de la persona (ficha 0008).
//
// Se guarda en localStorage, una libreta que el navegador le da a cada sitio y que no se
// borra al cerrar la app. Ninguna otra página puede leerla. Si el navegador no la permite,
// la sesión dura hasta cerrar la app.

import { useSyncExternalStore } from 'react'
import { avisarCambio } from './cambios.js'

const NOMBRE = 'sabor-express:sesion'

function leer() {
  try {
    const guardada = JSON.parse(globalThis.localStorage?.getItem(NOMBRE) ?? 'null')
    return guardada?.token && guardada.usuario ? guardada : null
  } catch {
    return null
  }
}

let sesion = leer()
const oyentes = new Set()

function cambiar(nueva) {
  sesion = nueva
  for (const avisar of oyentes) avisar()
}

function escribir(nueva) {
  try {
    if (nueva) localStorage.setItem(NOMBRE, JSON.stringify(nueva))
    else localStorage.removeItem(NOMBRE)
  } catch {
    // Sin permiso para guardar: la sesión vive hasta cerrar la app.
  }
  cambiar(nueva)
}

/** { token, usuario }, o null si navega un visitante. */
export const sesionGuardada = () => sesion

/** Entró una persona: lo que está en pantalla se vuelve a pedir, ahora con su nombre. */
export function guardarSesion({ token, usuario }) {
  escribir({ token, usuario })
  avisarCambio()
}

/** Salió, o Django ya no reconoce su token. */
export function olvidarSesion() {
  escribir(null)
  avisarCambio()
}

/** Pone al día los datos de la persona, por ejemplo si ahora es dueña de un local. */
export function actualizarUsuario(usuario) {
  if (!sesion || JSON.stringify(sesion.usuario) === JSON.stringify(usuario)) return
  escribir({ ...sesion, usuario })
}

// Entrar o salir en una pestaña también cambia las demás.
globalThis.addEventListener?.('storage', ({ key }) => {
  if (key !== null && key !== NOMBRE) return
  cambiar(leer())
  avisarCambio()
})

function escuchar(avisar) {
  oyentes.add(avisar)
  return () => oyentes.delete(avisar)
}

export const useSesionGuardada = () => useSyncExternalStore(escuchar, sesionGuardada)
