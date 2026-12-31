import { useEffect, useRef } from 'react'

/** Mide una caja y le dice su alto a estilos.css, para dejarle sitio cuando se queda fija. */
export function useAltoEnCss(variable) {
  const caja = useRef(null)
  useEffect(() => {
    const raiz = document.documentElement.style
    const elemento = caja.current
    const medir = new ResizeObserver(() =>
      raiz.setProperty(variable, `${elemento.offsetHeight}px`),
    )
    medir.observe(elemento)
    return () => {
      medir.disconnect()
      raiz.removeProperty(variable)
    }
  }, [variable])
  return caja
}
