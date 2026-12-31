import { IconRefresh } from '@tabler/icons-react'
import { useState } from 'react'
import { useVersionNueva } from '../lib/version.js'
import Boton from './Boton.jsx'

/** «Hay una versión nueva», con un botón que la trae. Nunca recarga sola: alguien puede estar
 * escribiendo una reseña. */
export default function AvisoDeVersion() {
  const hayNueva = useVersionNueva()
  const [actualizando, setActualizando] = useState(false)

  const actualizar = () => {
    setActualizando(true)
    window.location.reload()
  }

  // La caja existe siempre: así el lector de pantalla se entera cuando llega el mensaje.
  return (
    <div role="status">
      {hayNueva && (
        <div className="border-b border-borde bg-destaque">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
            <p className="text-sm">
              <strong className="block font-semibold">Hay una versión nueva</strong>
              Si estás escribiendo algo, guárdalo antes.
            </p>
            <Boton
              Icono={IconRefresh}
              onClick={actualizar}
              disabled={actualizando}
              className="shrink-0"
            >
              {actualizando ? 'Actualizando…' : 'Actualizar'}
            </Boton>
          </div>
        </div>
      )}
    </div>
  )
}
