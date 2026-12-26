import { IconChevronRight } from '@tabler/icons-react'
import { Link } from 'react-router'
import { AREAS } from '../lib/areas.js'

/** Tarjeta ancha que lleva a otra sección, con el color de su área. */
export default function Acceso({ a, area, Icono, titulo, texto }) {
  const { suave, fuerte } = AREAS[area]
  return (
    <Link
      to={a}
      className={`flex items-center gap-4 rounded-tarjeta p-4 hover:brightness-[0.98] ${suave}`}
    >
      <span className={`grid size-12 shrink-0 place-items-center rounded-campo ${fuerte}`}>
        <Icono size={26} aria-hidden />
      </span>
      <span className="grow">
        <strong className="block font-semibold">{titulo}</strong>
        <span className="text-sm text-tinta-suave">{texto}</span>
      </span>
      <IconChevronRight size={20} className="shrink-0 text-tinta-suave" aria-hidden />
    </Link>
  )
}
