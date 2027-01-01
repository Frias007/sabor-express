import { useEffect, useMemo, useState } from 'react'
import { CENTRO_DE_BARINAS, ContextoUbicacion, pedirPunto, yaDioPermiso } from '../lib/ubicacion.js'

/**
 * Guarda la ubicación mientras la app está abierta, y solo ahí. Nunca se pide al entrar: se
 * pide cuando la persona toca el botón. Si ya había dado permiso, se usa sola, porque el
 * navegador no vuelve a preguntar (RNF-07). api.js la redondea antes de enviarla a Django.
 */
export default function ProveedorUbicacion({ children }) {
  const [punto, setPunto] = useState(null)
  const [estado, setEstado] = useState('revisando')

  useEffect(() => {
    let vigente = true
    yaDioPermiso()
      .then((si) => (si ? pedirPunto() : null))
      // Aquí la persona no tocó nada: si falla, no se le muestra un error.
      .catch(() => null)
      .then((hallado) => {
        if (!vigente) return
        if (hallado) setPunto(hallado)
        // Si mientras tanto tocó el botón, manda lo que ella pidió.
        setEstado((actual) => (hallado ? 'activa' : actual === 'revisando' ? 'sin-pedir' : actual))
      })
    return () => {
      vigente = false
    }
  }, [])

  const valor = useMemo(() => {
    const activar = async () => {
      setEstado('buscando')
      try {
        setPunto(await pedirPunto())
        setEstado('activa')
      } catch {
        setEstado('negada')
      }
    }
    return { punto: punto ?? CENTRO_DE_BARINAS, esPropia: punto !== null, estado, activar }
  }, [punto, estado])

  return <ContextoUbicacion value={valor}>{children}</ContextoUbicacion>
}
