import { useEffect, useRef } from 'react'
import Aviso from './Aviso.jsx'
import Boton from './Boton.jsx'

/**
 * Formulario con su botón y su mensaje de error. «envio» viene de useEnvio(). Si
 * algo no pasó la revisión, lleva a la persona al primer campo por corregir.
 */
export default function Formulario({
  envio,
  alEnviar,
  boton,
  area = 'marca',
  alCancelar,
  className = 'grid gap-4',
  children,
}) {
  const formulario = useRef(null)
  const { error, enviando } = envio

  useEffect(() => {
    if (error && !enviando) formulario.current.querySelector('[aria-invalid="true"]')?.focus()
  }, [error, enviando])

  return (
    <form
      ref={formulario}
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault()
        alEnviar()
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
        <Boton type="submit" area={area} disabled={enviando} className="min-h-12 grow sm:grow-0">
          {enviando ? 'Un momento…' : boton}
        </Boton>
      </div>
    </form>
  )
}
