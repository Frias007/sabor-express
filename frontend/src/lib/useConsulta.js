import { useEffect, useState } from 'react'
import { useVersion, versionActual } from './cambios.js'

// Lo último que respondió cada consulta, mientras la app está abierta. Así, al volver a una
// pantalla se ve enseguida y en el mismo punto, y se pone al día por detrás. Cuando algo se
// guarda o cambia la sesión, se olvida todo.
const memoria = { version: 0, respuestas: new Map() }

function recordar(consultar, clave) {
  if (memoria.version !== versionActual()) return undefined
  return memoria.respuestas.get(consultar)?.get(clave)
}

function anotar(consultar, clave, datos) {
  if (memoria.version !== versionActual()) {
    memoria.version = versionActual()
    memoria.respuestas.clear()
  }
  if (!memoria.respuestas.has(consultar)) memoria.respuestas.set(consultar, new Map())
  memoria.respuestas.get(consultar).set(clave, datos)
}

/**
 * Pide datos a la ventanilla y avisa cuando llegan.
 *
 * «consultar» es una función de api.js y «pedido» lo que se le envía. Mientras llega la
 * respuesta nueva se conserva la anterior, para que la pantalla no parpadee; en ese rato,
 * «atrasados» es verdadero. Si el pedido cambia o la persona se va, el anterior se cancela.
 * Cuando algo se guarda en cualquier pantalla, los datos se piden otra vez.
 */
export function useConsulta(consultar, pedido) {
  const version = useVersion()
  const clave = JSON.stringify(pedido) ?? ''
  const [vuelta, setVuelta] = useState(0)
  const [respuesta, setRespuesta] = useState(() => ({
    clave,
    datos: recordar(consultar, clave),
    error: null,
  }))

  useEffect(() => {
    const control = new AbortController()
    const suClave = JSON.stringify(pedido) ?? ''
    consultar(pedido, control.signal)
      .then((datos) => {
        if (control.signal.aborted) return
        anotar(consultar, suClave, datos)
        setRespuesta({ clave: suClave, datos, error: null })
      })
      .catch((error) => {
        if (control.signal.aborted) return
        setRespuesta({ clave: suClave, datos: undefined, error })
      })
    return () => control.abort()
  }, [consultar, pedido, version, vuelta])

  const alDia = respuesta.clave === clave
  const recordados = alDia ? undefined : recordar(consultar, clave)
  const datos = recordados ?? respuesta.datos
  const error = alDia ? respuesta.error : null

  return {
    datos,
    error,
    cargando: datos === undefined && !error,
    atrasados: !alDia && recordados === undefined && datos !== undefined,
    reintentar: () => {
      setRespuesta({ clave, datos: undefined, error: null })
      setVuelta(vuelta + 1)
    },
  }
}
