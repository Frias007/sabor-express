import { createContext, use } from 'react'

/**
 * Mientras la persona no dé permiso, las distancias se miden desde la Plaza
 * Bolívar de Barinas, y la pantalla lo dice: «a 2,4 km del centro».
 */
export const CENTRO_DE_BARINAS = { lat: 8.6314, lng: -70.2092 }

export const ContextoUbicacion = createContext(null)

/**
 * { punto, esPropia, estado, activar }. El estado es «revisando» (¿ya había dado permiso?),
 * «sin-pedir», «buscando», «activa» o «negada».
 */
export const useUbicacion = () => use(ContextoUbicacion)

/**
 * Dice si la persona ya dio permiso en otra visita. Solo mira la respuesta guardada en el
 * navegador: no abre ninguna pregunta. Si el navegador no sabe decirlo, es que no.
 */
export async function yaDioPermiso(navegador = navigator) {
  try {
    const { state } = await navegador.permissions.query({ name: 'geolocation' })
    return state === 'granted'
  } catch {
    return false
  }
}

/** Dónde está la persona. Si no ha dado permiso, el navegador se lo pregunta. */
export const pedirPunto = (navegador = navigator) =>
  new Promise((resolver, rechazar) => {
    if (!navegador.geolocation) {
      rechazar(new Error('Este navegador no da la ubicación.'))
      return
    }
    navegador.geolocation.getCurrentPosition(
      ({ coords }) => resolver({ lat: coords.latitude, lng: coords.longitude }),
      rechazar,
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    )
  })
