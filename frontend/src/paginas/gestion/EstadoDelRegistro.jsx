const ESTADOS = {
  PENDIENTE: { nombre: 'Pendiente', color: 'bg-destaque' },
  ACTIVO: { nombre: 'Activo', color: 'bg-recetas-suave' },
  RECHAZADO: { nombre: 'Rechazado', color: 'border border-error text-error' },
  SUSPENDIDO: { nombre: 'Suspendido', color: 'border border-error text-error' },
  REPORTADA: { nombre: 'Reportada', color: 'bg-destaque' },
  EN_REVISION: { nombre: 'En revisión', color: 'bg-gestion-suave' },
}

/** Etiqueta con el estado de un restaurante (Figura 15) o de una reseña (Figura 16). */
export default function EstadoDelRegistro({ estado }) {
  const { nombre, color } = ESTADOS[estado]
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-medium ${color}`}
    >
      {nombre}
    </span>
  )
}
