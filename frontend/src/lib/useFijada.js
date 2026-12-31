import { useEffect, useRef, useState } from 'react'

/**
 * Dice si una caja «sticky» ya quedó fija arriba: CSS la fija solo, pero no avisa cuándo.
 * «antes» son los píxeles de margen para enterarse un poco antes de que llegue.
 */
export function useFijada(antes = () => 1) {
  const caja = useRef(null)
  const [fijada, setFijada] = useState(false)

  useEffect(() => {
    const revisar = () => {
      const { position, top } = getComputedStyle(caja.current)
      const falta = caja.current.getBoundingClientRect().top - parseFloat(top)
      setFijada(position === 'sticky' && window.scrollY > 0 && falta <= antes())
    }
    // Se revisa en el cuadro siguiente: Safari avisa que se deslizó antes de mover la caja.
    let cuadro
    const pedir = () => {
      cancelAnimationFrame(cuadro)
      cuadro = requestAnimationFrame(revisar)
    }
    pedir()
    window.addEventListener('scroll', pedir, { passive: true })
    window.addEventListener('resize', pedir)
    return () => {
      cancelAnimationFrame(cuadro)
      window.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', pedir)
    }
  }, [antes])

  return [caja, fijada]
}
