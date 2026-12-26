import { useMemo } from 'react'
import { obtenerSesion } from '../lib/api.js'
import { ContextoSesion } from '../lib/sesion.js'
import { useConsulta } from '../lib/useConsulta.js'

/** Le dice a toda la app quién la está usando: un visitante o una persona con cuenta. */
export default function ProveedorSesion({ children }) {
  const { datos, cargando } = useConsulta(obtenerSesion)
  const valor = useMemo(() => ({ usuario: datos ?? null, cargando }), [datos, cargando])
  return <ContextoSesion value={valor}>{children}</ContextoSesion>
}
