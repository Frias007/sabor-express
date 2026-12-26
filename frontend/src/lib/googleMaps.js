// Enlace que abre la ruta en Google Maps (RF-09). No necesita clave de API.
//
// No enviamos la ubicación de la persona: Google Maps usa la del teléfono si ella
// se lo permite. Así la app no comparte su ubicación con nadie (RNF-07).

export const MEDIOS = [
  { id: 'carro', nombre: 'En carro', modo: 'driving' },
  // Google Maps tiene un modo para motos (two-wheeler), pero no en Venezuela. Por
  // eso la moto usa la ruta de carro, que va por las mismas calles.
  { id: 'moto', nombre: 'En moto', modo: 'driving' },
  { id: 'pie', nombre: 'A pie', modo: 'walking' },
]

export function enlaceDeRuta({ lat, lng }, modo) {
  const datos = new URLSearchParams({
    api: '1',
    destination: `${lat},${lng}`,
    travelmode: modo,
  })
  return `https://www.google.com/maps/dir/?${datos}`
}

/** Enlace para ver un punto en Google Maps, sin ruta. */
export const enlaceDePunto = ({ lat, lng }) =>
  `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: `${lat},${lng}` })}`
