import { useEffect, useRef } from 'react'
import { useServidor } from '../lib/servidor.js'
import { estadoDelBoton } from '../lib/useGuardado.js'
import Aviso from './Aviso.jsx'
import Boton from './Boton.jsx'

/**
 * Formulario con su botón y su mensaje de error. «envio» viene de useEnvio(). Si
 * algo no pasó la revisión, lleva a la persona al primer campo por corregir. Con
 * «guardado», que viene de useGuardado(), el botón dice si hay cambios por guardar.
 */
export default function Formulario({
  envio,
  alEnviar,
  boton,
  area = 'marca',
  alCancelar,
  guardado,
  className = 'grid gap-4',
  children,
}) {
  const formulario = useRef(null)
  const { error, enviando } = envio
  // Una hoja abierta tapa el aviso de arriba: aquí lo dice el botón.
  const despertando = useServidor() === 'despertando'
  const { texto, apagado } = estadoDelBoton({ texto: boton, enviando, despertando, guardado })

  useEffect(() => {
    if (error && !enviando) formulario.current.querySelector('[aria-invalid="true"]')?.focus()
  }, [error, enviando])

  return (
    <form
      ref={formulario}
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault()
        if (!apagado) alEnviar()
      }}
      className={className}
    >
      {children}
      {error && <Aviso tipo="error">{error}</Aviso>}
      <div className="flex flex-wrap gap-3">
        {alCancelar && (
          <Boton variante="borde" onClick={alCancelar}>
            Cancelar
          </Boton>
        )}
        <Boton type="submit" area={area} disabled={apagado} className="min-h-12 grow sm:grow-0">
          {texto}
        </Boton>
        {/* Los lectores de pantalla no leen un botón que cambia: se enteran por aquí. */}
        {guardado && (
          <span role="status" className="sr-only">
            {!enviando && !guardado.hayCambios && guardado.existe ? 'Guardado' : ''}
          </span>
        )}
      </div>
    </form>
  )
}
