import { IconClock, IconMapPin, IconStar, IconStarFilled } from '@tabler/icons-react'
import {
  contar,
  detalleDelHorario,
  enEstrellas,
  enKilometros,
} from '../lib/formatos.js'
import { useUbicacion } from '../lib/ubicacion.js'
import Aviso from './Aviso.jsx'

/** Nota ponderada y cantidad de reseñas: «★ 4,7 · 101 reseñas». */
export function Valoracion({ restaurante, corta = false }) {
  const { valoracion, total_resenas: total } = restaurante

  // Sin reseñas no hay nota que mostrar: un número aquí parecería una opinión.
  if (total === 0) {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap text-tinta-suave">
        <IconStar size={16} aria-hidden />
        {corta ? 'Sin reseñas' : 'Aún sin reseñas'}
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <IconStarFilled size={16} className="text-marca" aria-hidden />
      <span className="sr-only">Valoración:</span>
      <strong className="font-semibold">{enEstrellas(valoracion)}</strong>
      <span className="text-tinta-suave">
        {corta ? `(${total})` : `· ${contar(total, 'reseña')}`}
      </span>
    </span>
  )
}

/** «Abierto · cierra a las 11:00 p. m.», calculado con el horario (Figura 15). */
export function EstadoDelLocal({ horario, corto = false }) {
  // Un local recién aprobado puede no haber cargado su horario todavía.
  if (horario.sin_horario) return <span className="text-tinta-suave">Horario sin publicar</span>

  const detalle = detalleDelHorario(horario)
  return (
    <span className="inline-flex items-start gap-1.5">
      <span
        aria-hidden
        className={`mt-[0.4em] size-2 shrink-0 rounded-full ${horario.abierto ? 'bg-recetas' : 'bg-borde-campo'}`}
      />
      <span>
        <strong className="font-semibold">{horario.abierto ? 'Abierto' : 'Cerrado'}</strong>
        {!corto && detalle && <span className="text-tinta-suave"> · {detalle}</span>}
      </span>
    </span>
  )
}

/** «A 2,4 km de ti» o, sin permiso de ubicación, «A 2,4 km del centro» (RF-08). */
export function Distancia({ km, corta = false }) {
  const { esPropia } = useUbicacion()
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <IconMapPin size={16} className="text-tinta-suave" aria-hidden />
      {corta ? enKilometros(km) : `A ${enKilometros(km)} ${esPropia ? 'de ti' : 'del centro'}`}
    </span>
  )
}

export function Etiqueta({ children }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-marca-suave px-2.5 py-1 text-xs font-medium">
      {children}
    </span>
  )
}

/** Distingue los locales inventados de los reales mientras dure la demo. */
export function EtiquetaEjemplo({ className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full bg-destaque px-2.5 py-1 text-xs font-medium ${className}`}
    >
      Ejemplo
    </span>
  )
}

export function Cargando() {
  return (
    <p role="status" className="flex items-center justify-center gap-2 py-16 text-tinta-suave">
      <IconClock size={20} aria-hidden />
      Un momento…
    </p>
  )
}

/** Lo que se ve mientras llega una consulta de useConsulta(), o si la API no pudo cumplirla. */
export function Esperando({ consulta: { cargando, error, reintentar } }) {
  if (cargando) return <Cargando />
  if (!error) return null
  return (
    <Aviso tipo="error" className="my-4">
      <p>{error.message}</p>
      <button
        type="button"
        onClick={reintentar}
        className="min-h-11 font-medium underline underline-offset-4"
      >
        Reintentar
      </button>
    </Aviso>
  )
}
