import { IconStar, IconStarFilled } from '@tabler/icons-react'
import { contar, enEstrellas } from '../lib/formatos.js'

/** «★ 4,2 · 3 opiniones». Sin opiniones no hay nota que mostrar. */
export function ValoracionDeReceta({ receta: { valoracion, total_valoraciones: total } }) {
  if (total === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-tinta-suave">
        <IconStar size={16} aria-hidden />
        Aún sin valorar
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <IconStarFilled size={16} className="text-marca" aria-hidden />
      <span className="sr-only">Valoración:</span>
      <strong className="font-semibold">{enEstrellas(valoracion)}</strong>
      <span className="text-tinta-suave">· {contar(total, 'opinión', 'opiniones')}</span>
    </span>
  )
}

export function EtiquetaTipica() {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-destaque px-2.5 py-1 text-xs font-medium">
      Típica
    </span>
  )
}
