import { Link } from 'react-router'
import { AREAS } from '../lib/areas.js'

const BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-campo text-center disabled:opacity-60'

const VARIANTES = {
  lleno: ({ fuerte }) => `px-4 font-semibold hover:brightness-95 ${fuerte}`,
  borde: () => 'border border-borde-campo bg-white px-4 font-medium hover:bg-superficie',
  texto: ({ texto }) => `px-2 font-medium underline-offset-4 hover:underline ${texto}`,
  peligro: () => 'border border-error bg-white px-4 font-medium text-error hover:bg-superficie',
}

/** Botón con el color de su área. Con «a» es un enlace que se ve como botón. */
export default function Boton({
  area = 'marca',
  variante = 'lleno',
  a,
  Icono,
  className = '',
  children,
  ...resto
}) {
  const clases = `${BASE} ${VARIANTES[variante](AREAS[area])} ${className}`
  const contenido = (
    <>
      {Icono && <Icono size={20} className="shrink-0" aria-hidden />}
      {children}
    </>
  )
  if (a) {
    return (
      <Link to={a} className={clases} {...resto}>
        {contenido}
      </Link>
    )
  }
  return (
    <button type="button" className={clases} {...resto}>
      {contenido}
    </button>
  )
}
