import L from 'leaflet'

const COLORES = { local: 'bg-marca', persona: 'bg-cuenta' }

/** Pin redondo con los colores de la app, en lugar del ícono azul de Leaflet. */
export const pin = (tipo) =>
  L.divIcon({
    className: '',
    html: `<span class="block size-6 rounded-full border-4 border-white shadow-tarjeta ${COLORES[tipo]}"></span>`,
    iconSize: [24, 24],
  })

/** Dibuja las calles. OpenStreetMap es libre, pero pide que su crédito esté a la vista. */
export function agregarFondo(mapa) {
  mapa.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>')
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(mapa)
}
