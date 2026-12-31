import { useMemo, useState } from 'react'
import { CENTRO_DE_BARINAS, ContextoUbicacion } from '../lib/ubicacion.js'

/**
 * Guarda la ubicación mientras la app está abierta. Solo se pide cuando la persona toca el
 * botón, y api.js la redondea antes de enviarla a Django para medir (RNF-07).
 */
export default function ProveedorUbicacion({ children }) {
  const [punto, setPunto] = useState(null)
  const [estado, setEstado] = useState('sin-pedir')

  const valor = useMemo(() => {
    const activar = () => {
      if (!navigator.geolocation) {
        setEstado('negada')
        return
      }
      setEstado('buscando')
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          setPunto({ lat: coords.latitude, lng: coords.longitude })
          setEstado('activa')
        },
        () => setEstado('negada'),
        { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
      )
    }
    return { punto: punto ?? CENTRO_DE_BARINAS, esPropia: punto !== null, estado, activar }
  }, [punto, estado])

  return <ContextoUbicacion value={valor}>{children}</ContextoUbicacion>
}
