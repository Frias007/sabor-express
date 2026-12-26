import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import { agregarFondo, pin } from '../../lib/mapa.js'

/** Mapa de OpenStreetMap con el local y, si dio permiso, la persona. */
export default function Mapa({ local, nombre, persona }) {
  const caja = useRef(null)

  useEffect(() => {
    const destino = [local.lat, local.lng]
    const mapa = L.map(caja.current, { scrollWheelZoom: false, zoomControl: false }).setView(
      destino,
      16,
    )
    L.control.zoom({ zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(mapa)
    agregarFondo(mapa)

    L.marker(destino, { icon: pin('local'), title: nombre, alt: nombre }).addTo(mapa)

    if (persona) {
      const origen = [persona.lat, persona.lng]
      L.marker(origen, { icon: pin('persona'), title: 'Tú', alt: 'Tu ubicación' }).addTo(mapa)
      mapa.fitBounds([origen, destino], { padding: [40, 40] })
    }

    return () => mapa.remove()
  }, [local, nombre, persona])

  return (
    <div
      ref={caja}
      role="region"
      aria-label={`Mapa con la ubicación de ${nombre}`}
      className="h-64 rounded-tarjeta border border-borde bg-superficie sm:h-80 lg:h-[26rem]"
    />
  )
}
