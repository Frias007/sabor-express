import { useEffect } from 'react'
import { Navigate } from 'react-router'
import { cerrarSesion } from '../../lib/api.js'

/**
 * Cierra la sesión y lleva a Inicio. Es una pantalla aparte, fuera de las que piden
 * cuenta: si se cerrara dentro de una de ellas, la app pediría entrar otra vez.
 */
export default function Salir() {
  useEffect(() => {
    cerrarSesion()
  }, [])
  return <Navigate to="/" replace />
}
