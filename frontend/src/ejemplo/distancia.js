// Distancia en línea recta entre dos puntos de la Tierra (RF-08), con la
// fórmula de Haversine. En la Fase 3 esta cuenta la hace PostGIS.

const RADIO_DE_LA_TIERRA_KM = 6371

const aRadianes = (grados) => (grados * Math.PI) / 180

export function distanciaEnKm(desde, hasta) {
  const latitud = aRadianes(hasta.lat - desde.lat)
  const longitud = aRadianes(hasta.lng - desde.lng)
  const a =
    Math.sin(latitud / 2) ** 2 +
    Math.cos(aRadianes(desde.lat)) *
      Math.cos(aRadianes(hasta.lat)) *
      Math.sin(longitud / 2) ** 2
  return 2 * RADIO_DE_LA_TIERRA_KM * Math.asin(Math.sqrt(a))
}
