import { useEffect, useMemo } from 'react'
import { actualizarSesion } from '../lib/api.js'
import { ContextoSesion } from '../lib/sesion.js'
import { sesionGuardada, useSesionGuardada } from '../lib/sesionGuardada.js'

/**
 * Le dice a toda la app quién la está usando: un visitante o una persona con cuenta. Al
 * abrirla vale lo guardado, sin esperar a nadie, y Django confirma por detrás si el token
 * sigue sirviendo y qué rol tiene.
 */
export default function ProveedorSesion({ children }) {
  const usuario = useSesionGuardada()?.usuario ?? null

  useEffect(() => {
    if (sesionGuardada()) actualizarSesion()
  }, [])

  const valor = useMemo(() => ({ usuario }), [usuario])
  return <ContextoSesion value={valor}>{children}</ContextoSesion>
}
