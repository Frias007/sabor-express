import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { IconCurrentLocation } from '@tabler/icons-react'
import { useEffect, useRef, useState } from 'react'
import Boton from '../../componentes/Boton.jsx'
import { MensajeDeError } from '../../componentes/Campo.jsx'
import { agregarFondo, pin } from '../../lib/mapa.js'
import { CENTRO_DE_BARINAS } from '../../lib/ubicacion.js'

/** Mapa para marcar dónde queda el local (restaurante.ubicacion). Se toca y listo. */
export default function ElegirPunto({ punto, alElegir, error }) {
  const caja = useRef(null)
  const mapa = useRef(null)
  const marca = useRef(null)
  const elegir = useRef(alElegir)
  const [inicial] = useState(punto)
  const [estado, setEstado] = useState('')

  useEffect(() => {
    elegir.current = alElegir
  }, [alElegir])

  useEffect(() => {
    const nuevo = L.map(caja.current, { scrollWheelZoom: false }).setView(
      inicial ?? CENTRO_DE_BARINAS,
      inicial ? 16 : 14,
    )
    agregarFondo(nuevo)
    nuevo.on('click', ({ latlng }) => elegir.current({ lat: latlng.lat, lng: latlng.lng }))
    mapa.current = nuevo
    return () => {
      nuevo.remove()
      mapa.current = null
      marca.current = null
    }
  }, [inicial])

  useEffect(() => {
    if (!punto) return
    if (marca.current) marca.current.setLatLng(punto)
    else {
      marca.current = L.marker(punto, { icon: pin('local'), alt: 'Tu local' }).addTo(mapa.current)
    }
  }, [punto])

  const usarMiUbicacion = () => {
    if (!navigator.geolocation) {
      setEstado('No pudimos ver tu ubicación. Toca el mapa.')
      return
    }
    setEstado('Buscando…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const aqui = { lat: coords.latitude, lng: coords.longitude }
        alElegir(aqui)
        mapa.current?.setView(aqui, 17)
        setEstado('')
      },
      () => setEstado('No pudimos ver tu ubicación. Toca el mapa.'),
      { enableHighAccuracy: true, timeout: 10_000 },
    )
  }

  return (
    <div>
      <p className="mb-1 font-medium">¿Dónde queda en el mapa?</p>
      <p className="mb-2 text-sm text-tinta-suave">
        Toca el punto exacto. Con eso calculamos la distancia y la ruta.
      </p>
      {/* El borde va por fuera: Leaflet pone sus propias clases en la caja del mapa y
          React se las borraría al cambiar el color. */}
      <div
        className={`overflow-hidden rounded-tarjeta border ${error ? 'border-error' : 'border-borde'}`}
      >
        <div
          ref={caja}
          role="region"
          aria-label="Mapa para marcar el local"
          className="h-64 bg-superficie"
        />
      </div>
      <MensajeDeError>{error}</MensajeDeError>
      <Boton
        area="gestion"
        variante="texto"
        Icono={IconCurrentLocation}
        onClick={usarMiUbicacion}
        className="-ml-2"
      >
        Estoy en el local: usar mi ubicación
      </Boton>
      <p role="status" className="text-sm text-tinta-suave">
        {estado || (punto ? 'Punto marcado.' : '')}
      </p>
    </div>
  )
}
