// En qué estado de Venezuela cae un punto.
//
// Se calcula aquí, en el teléfono, con un mapa de los límites que viene dentro de la app: la
// ubicación no sale de la pantalla (RNF-07). El mapa es de Natural Earth, que es de dominio
// público, y está simplificado: cerca de un límite puede equivocarse por uno o dos
// kilómetros, y para un saludo alcanza (ficha 0015).

import { useEffect, useState } from 'react'

/**
 * ¿El punto está dentro del contorno? Se traza una línea desde el punto hacia un lado y se
 * cuentan los bordes que cruza: si son impares, está adentro.
 */
function estaDentro([x, y], contorno) {
  let adentro = false
  for (let i = 0, j = contorno.length - 1; i < contorno.length; j = i, i += 1) {
    const [x1, y1] = contorno[i]
    const [x2, y2] = contorno[j]
    if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) adentro = !adentro
  }
  return adentro
}

/** «Zulia», o null si está fuera de Venezuela. Un estado puede tener varios pedazos, como islas. */
export async function estadoDe({ lat, lng }) {
  // Va en un archivo aparte, para no demorar la primera pantalla.
  const { default: estados } = await import('./estadosDeVenezuela.json')
  const punto = [lng, lat]
  const hallado = Object.entries(estados).find(([, pedazos]) =>
    pedazos.some(
      ([afuera, ...huecos]) =>
        estaDentro(punto, afuera) && !huecos.some((hueco) => estaDentro(punto, hueco)),
    ),
  )
  return hallado?.[0] ?? null
}

/** El estado donde cae «punto», o null mientras se calcula, si no hay punto o si falla. */
export function useEstadoDe(punto) {
  const [respuesta, setRespuesta] = useState({ punto: null, estado: null })
  useEffect(() => {
    if (!punto) return undefined
    let vigente = true
    estadoDe(punto)
      .then((estado) => vigente && setRespuesta({ punto, estado }))
      // Sin el mapa se queda el saludo que ya estaba.
      .catch(() => {})
    return () => {
      vigente = false
    }
  }, [punto])
  return respuesta.punto === punto ? respuesta.estado : null
}
