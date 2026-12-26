import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import { useRef, useState } from 'react'
import Foto from '../../componentes/Foto.jsx'

function Flecha({ nombre, Icono, onClick, className }) {
  return (
    <button
      type="button"
      aria-label={nombre}
      onClick={onClick}
      className={`absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-tarjeta hover:bg-white ${className}`}
    >
      <Icono size={22} aria-hidden />
    </button>
  )
}

/**
 * Fotos del local en el orden que eligió el dueño (foto_restaurante.orden). En el
 * teléfono se deslizan con el dedo; con el ratón se usan las flechas.
 */
export default function Galeria({ fotos, nombre }) {
  const fila = useRef(null)
  const [actual, setActual] = useState(0)

  const alDeslizar = ({ currentTarget }) =>
    setActual(Math.round(currentTarget.scrollLeft / currentTarget.clientWidth))

  const mover = (paso) =>
    fila.current.scrollBy({ left: paso * fila.current.clientWidth, behavior: 'smooth' })

  if (fotos.length === 0) {
    return <Foto alt="" className="aspect-[4/3] w-full self-start rounded-tarjeta" />
  }

  return (
    <div className="relative self-start">
      <ul
        ref={fila}
        tabIndex={0}
        aria-label={`Fotos de ${nombre}`}
        onScroll={alDeslizar}
        className="sin-barra flex snap-x snap-mandatory overflow-x-auto rounded-tarjeta"
      >
        {fotos.map(({ url, orden }) => (
          <li key={orden} className="w-full shrink-0 snap-center">
            <img
              src={url}
              alt={`Foto ${orden} de ${fotos.length} de ${nombre}`}
              className="aspect-[4/3] w-full object-cover"
            />
          </li>
        ))}
      </ul>
      {actual > 0 && (
        <Flecha
          nombre="Foto anterior"
          Icono={IconChevronLeft}
          onClick={() => mover(-1)}
          className="left-3"
        />
      )}
      {actual < fotos.length - 1 && (
        <Flecha
          nombre="Foto siguiente"
          Icono={IconChevronRight}
          onClick={() => mover(1)}
          className="right-3"
        />
      )}
      {fotos.length > 1 && (
        <p
          aria-hidden
          className="absolute right-3 bottom-3 rounded-full bg-tinta/80 px-3 py-1 text-xs font-medium text-white"
        >
          {actual + 1} de {fotos.length}
        </p>
      )}
    </div>
  )
}
