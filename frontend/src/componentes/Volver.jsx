import { IconArrowLeft } from '@tabler/icons-react'
import { useNavigate } from 'react-router'

/**
 * Vuelve a la pantalla anterior. Si la persona llegó directo por un enlace, no
 * hay pantalla anterior en la app: en ese caso la lleva a «destino».
 */
export default function Volver({ destino }) {
  const navegar = useNavigate()

  const volver = () => {
    // React Router numera las pantallas visitadas; la 0 es la primera.
    const hayAnterior = window.history.state?.idx > 0
    if (hayAnterior) navegar(-1)
    else navegar(destino)
  }

  return (
    <button
      type="button"
      onClick={volver}
      className="-mt-2 -ml-2 inline-flex min-h-11 items-center gap-1 rounded-campo px-2 font-medium text-tinta-suave hover:text-tinta"
    >
      <IconArrowLeft size={20} aria-hidden />
      Volver
    </button>
  )
}
