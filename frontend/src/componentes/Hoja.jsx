import { IconX } from '@tabler/icons-react'
import { useEffect, useId, useRef } from 'react'

/**
 * Hoja que sube desde abajo en el teléfono y ventana centrada en computadora.
 * Usa <dialog>: el navegador ya sabe cerrarla con Escape y cuidar el foco.
 */
export default function Hoja({ titulo, alCerrar, children }) {
  const dialogo = useRef(null)
  const idTitulo = useId()

  useEffect(() => {
    const elemento = dialogo.current
    elemento.showModal()
    return () => elemento.close()
  }, [])

  return (
    <dialog
      ref={dialogo}
      aria-labelledby={idTitulo}
      onCancel={(evento) => {
        evento.preventDefault()
        alCerrar()
      }}
      onClick={(evento) => evento.target === dialogo.current && alCerrar()}
      className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-hoja bg-white text-tinta backdrop:bg-tinta/50 sm:inset-0 sm:m-auto sm:h-fit sm:max-w-md sm:rounded-hoja"
    >
      <div className="p-4 pb-[calc(1.5rem+var(--orilla-abajo))] sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id={idTitulo} className="text-xl font-semibold">
            {titulo}
          </h2>
          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar"
            className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-superficie"
          >
            <IconX size={24} aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
