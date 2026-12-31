import { NavLink } from 'react-router'
import { AREAS } from '../lib/areas.js'

/**
 * Pestañas de una pantalla con varias partes. «opciones» es [{ ruta, nombre, aviso }];
 * «aviso» es un número opcional, por ejemplo cuántos reportes hay por revisar.
 */
export default function Pestanas({ etiqueta, opciones, area = 'marca', busqueda = '' }) {
  const { borde, texto, fuerte } = AREAS[area]
  return (
    <nav
      aria-label={etiqueta}
      className="sticky top-(--orilla-arriba) z-20 -mx-4 mt-4 mb-5 border-b border-borde bg-white px-2 md:top-16"
    >
      <ul className="grid auto-cols-fr grid-flow-col sm:flex">
        {opciones.map(({ ruta, nombre, aviso }) => (
          <li key={ruta}>
            <NavLink
              to={{ pathname: ruta, search: busqueda }}
              end
              // Así «Volver» regresa a la lista, no a la pestaña anterior.
              replace
              className={({ isActive }) =>
                `flex min-h-12 items-center justify-center gap-1.5 border-b-2 px-1 text-center text-sm whitespace-nowrap sm:px-5 sm:text-base ${
                  isActive
                    ? `font-semibold ${borde} ${texto}`
                    : 'border-transparent font-medium text-tinta-suave hover:text-tinta'
                }`
              }
            >
              {nombre}
              {aviso > 0 && (
                <span
                  className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-xs font-medium ${fuerte}`}
                >
                  {aviso}
                  <span className="sr-only"> por revisar</span>
                </span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
