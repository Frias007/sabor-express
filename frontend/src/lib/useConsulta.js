import { useEffect, useState } from 'react'
import { useVersion } from './cambios.js'

/**
 * Pide datos a la ventanilla y avisa cuando llegan.
 *
 * «consultar» es una función de api.js y «pedido» lo que se le envía. Mientras
 * llega la respuesta nueva se conserva la anterior, para que la pantalla no
 * parpadee. Si el pedido cambia a mitad de camino, la respuesta vieja se ignora.
 * Cuando algo se guarda en cualquier pantalla, los datos se piden otra vez.
 */
export function useConsulta(consultar, pedido) {
  const version = useVersion()
  const [respuesta, setRespuesta] = useState({ datos: undefined, error: null })

  useEffect(() => {
    let vigente = true
    consultar(pedido)
      .then((datos) => vigente && setRespuesta({ datos, error: null }))
      .catch((error) => vigente && setRespuesta({ datos: undefined, error }))
    return () => {
      vigente = false
    }
  }, [consultar, pedido, version])

  return {
    datos: respuesta.datos,
    error: respuesta.error,
    cargando: respuesta.datos === undefined && !respuesta.error,
  }
}
