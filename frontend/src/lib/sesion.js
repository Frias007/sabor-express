import { createContext, use } from 'react'

export const ContextoSesion = createContext(null)

/** { usuario, cargando }: «usuario» es null cuando navega un visitante. */
export const useSesion = () => use(ContextoSesion)

const ESPACIOS = { DUEÑO: '/gestion/dueno', ADMINISTRADOR: '/gestion/administrador' }

/** A dónde llega cada persona al iniciar sesión, según su rol (Figura 20). */
export const espacioDe = ({ rol }) => ESPACIOS[rol] ?? '/cuenta'

/** Lee ?volver= y solo acepta direcciones de la propia app. */
export function leerVolver(parametros) {
  const volver = parametros.get('volver')
  return volver && /^\/(?![/\\])/.test(volver) ? volver : null
}
