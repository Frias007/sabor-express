import { IconMapPin } from '@tabler/icons-react'
import { useUbicacion } from '../lib/ubicacion.js'

/**
 * Invita a activar la ubicación. Desaparece cuando ya está activa, y espera para salir si
 * todavía se está revisando: así no aparece y se va enseguida.
 */
export default function AvisoUbicacion({
  texto = 'Medimos desde el centro de Barinas.',
  className = '',
}) {
  const { estado, activar } = useUbicacion()
  if (estado === 'activa' || estado === 'revisando') return null

  return (
    <div
      className={`flex items-center gap-3 rounded-tarjeta bg-superficie p-3 pl-4 text-sm ${className}`}
    >
      <IconMapPin size={20} className="shrink-0 text-marca" aria-hidden />
      <p className="grow text-tinta-suave" role="status">
        {estado === 'negada'
          ? 'No pudimos ver tu ubicación. Seguimos midiendo desde el centro de Barinas.'
          : texto}
      </p>
      <button
        type="button"
        onClick={activar}
        disabled={estado === 'buscando'}
        className="min-h-11 shrink-0 rounded-campo border border-borde-campo bg-white px-3 font-medium disabled:text-tinta-suave"
      >
        {estado === 'buscando' ? 'Buscando…' : estado === 'negada' ? 'Reintentar' : 'Usar mi ubicación'}
      </button>
    </div>
  )
}
