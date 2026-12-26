import { IconAlertCircle, IconCircleCheckFilled, IconInfoCircle } from '@tabler/icons-react'

const TIPOS = {
  exito: { fondo: 'bg-recetas-suave', icono: 'text-recetas', Icono: IconCircleCheckFilled },
  error: { fondo: 'border border-error bg-white', icono: 'text-error', Icono: IconAlertCircle },
  nota: { fondo: 'bg-destaque', icono: 'text-tinta', Icono: IconInfoCircle },
}

/** Mensaje corto dentro de la pantalla. Los lectores de pantalla lo leen al aparecer. */
export default function Aviso({ tipo = 'exito', className = '', children }) {
  const { fondo, icono, Icono } = TIPOS[tipo]
  return (
    <div
      role={tipo === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-campo px-4 py-3 text-sm ${fondo} ${className}`}
    >
      <Icono size={20} className={`shrink-0 ${icono}`} aria-hidden />
      <div className="min-w-0 grow">{children}</div>
    </div>
  )
}
