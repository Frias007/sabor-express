import { IconSearch, IconX } from '@tabler/icons-react'
import { useId, useState } from 'react'

/** Caja para buscar por nombre, plato o tipo de comida (RF-01). */
export default function Buscador({ inicial = '', alBuscar, alBorrar }) {
  const [texto, setTexto] = useState(inicial)
  const id = useId()

  const enviar = (evento) => {
    evento.preventDefault()
    // En el teléfono, quitar el foco esconde el teclado y deja ver los resultados.
    evento.currentTarget.querySelector('input').blur()
    alBuscar(texto.trim())
  }

  return (
    <form role="search" onSubmit={enviar} className="flex gap-2">
      <div className="relative grow">
        <label htmlFor={id} className="sr-only">
          Busca un plato, un local o un tipo de comida
        </label>
        <input
          id={id}
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          placeholder="Pizza, pabellón, arepas…"
          className="h-12 w-full rounded-campo border border-borde-campo bg-white pr-11 pl-4 placeholder:text-tinta-suave"
        />
        {texto && (
          <button
            type="button"
            aria-label="Borrar lo escrito"
            onClick={() => {
              setTexto('')
              alBorrar?.()
            }}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center text-tinta-suave"
          >
            <IconX size={20} aria-hidden />
          </button>
        )}
      </div>
      <button
        type="submit"
        className="inline-flex h-12 min-w-12 items-center justify-center gap-2 rounded-campo bg-marca px-3 font-semibold text-white hover:brightness-95 sm:px-5"
      >
        <IconSearch size={22} aria-hidden />
        <span className="max-sm:sr-only">Buscar</span>
      </button>
    </form>
  )
}
