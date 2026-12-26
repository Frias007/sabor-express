import { useEffect, useState } from 'react'

/**
 * Pide datos a la ventanilla y avisa cuando llegan.
 *
 * «consultar» es una función de api.js y «pedido» lo que se le envía. Mientras
 * llega la respuesta nueva se conserva la anterior, para que la pantalla no
 * parpadee. Si el pedido cambia a mitad de camino, la respuesta vieja se ignora.
 */
export function useConsulta(consultar, pedido) {
  const [respuesta, setRespuesta] = useState({ datos: undefined, error: null })

  useEffect(() => {
    let vigente = true
    consultar(pedido)
      .then((datos) => vigente && setRespuesta({ datos, error: null }))
      .catch((error) => vigente && setRespuesta({ datos: undefined, error }))
    return () => {
      vigente = false
    }
  }, [consultar, pedido])

  return {
    datos: respuesta.datos,
    error: respuesta.error,
    cargando: respuesta.datos === undefined && !respuesta.error,
  }
}
