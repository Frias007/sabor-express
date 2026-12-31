import { useEffect, useRef } from 'react'
import { AREAS } from '../lib/areas.js'
import IconoDeComida from './IconoDeComida.jsx'

/** Botón redondeado para filtrar. Lleno con el color de su área cuando está activo. */
export function Pildora({ activa, area = 'marca', onClick, children }) {
  const { borde, fuerte } = AREAS[area]
  return (
    <button
      type="button"
      aria-pressed={activa}
      onClick={onClick}
      className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium ${
        activa ? `${borde} ${fuerte}` : 'border-borde-campo bg-white'
      }`}
    >
      {children}
    </button>
  )
}

/** Desliza la fila hasta que el botón se vea entero. */
function traerALaVista(fila, boton) {
  const { left, right } = boton.getBoundingClientRect()
  if (left < 0 || right > window.innerWidth) fila.scrollLeft += left - 16
}

/**
 * La fila de tipos de comida, igual en el Inicio y en Recetas: un toque cambia la lista de
 * abajo, sin salir de la pantalla. «opciones» es [{ valor, nombre, Icono }]; si una no trae
 * ícono propio, lleva el de su tipo de comida. La que quita el filtro va sin ícono.
 *
 * En el teléfono se desliza con el dedo; en la computadora se ven todas.
 */
export default function Pildoras({ etiqueta, opciones, elegida, alElegir, area }) {
  const fila = useRef(null)

  // Al volver a la pantalla, la elegida puede haber quedado fuera de la vista.
  useEffect(() => {
    const boton = fila.current.querySelector('[aria-pressed=true]')
    if (boton) traerALaVista(fila.current, boton)
  }, [opciones.length])

  return (
    <div
      ref={fila}
      role="group"
      aria-label={etiqueta}
      // Con el teclado, el navegador no siempre termina de mostrar el que quedó cortado.
      onFocus={({ target }) =>
        target.matches(':focus-visible') && traerALaVista(fila.current, target)
      }
      className="sin-barra -mx-4 flex gap-2 overflow-x-auto px-4 py-1 lg:flex-wrap"
    >
      {opciones.map(({ valor, nombre, Icono }) => (
        <Pildora
          key={nombre}
          area={area}
          activa={valor === elegida}
          onClick={() => alElegir(valor)}
        >
          {Icono ? (
            <Icono size={18} stroke={1.75} aria-hidden />
          ) : (
            valor !== null && <IconoDeComida nombre={nombre} size={18} />
          )}
          {nombre}
        </Pildora>
      ))}
    </div>
  )
}
