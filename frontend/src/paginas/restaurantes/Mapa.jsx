import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'

const COLORES = { local: 'bg-marca', persona: 'bg-cuenta' }

/** Pin redondo con los colores de la app, en lugar del ícono azul de Leaflet. */
const pin = (tipo) =>
  L.divIcon({
    className: '',
    html: `<span class="block size-6 rounded-full border-4 border-white shadow-tarjeta ${COLORES[tipo]}"></span>`,
    iconSize: [24, 24],
  })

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
    mapa.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>')

    // OpenStreetMap es libre, pero pide que su crédito esté a la vista.
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(mapa)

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
