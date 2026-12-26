import { createContext, use } from 'react'

/**
 * Mientras la persona no dé permiso, las distancias se miden desde la Plaza
 * Bolívar de Barinas, y la pantalla lo dice: «a 2,4 km del centro».
 */
export const CENTRO_DE_BARINAS = { lat: 8.6314, lng: -70.2092 }

export const ContextoUbicacion = createContext(null)

/** { punto, esPropia, estado, activar } */
export const useUbicacion = () => use(ContextoUbicacion)
