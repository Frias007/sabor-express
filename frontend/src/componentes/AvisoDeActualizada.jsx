import { IconX } from '@tabler/icons-react'
import { useEffect, useState } from 'react'
import { acabaDeActualizarse } from '../lib/version.js'

const ANTES_DE_SALIR = 600 // El lector de pantalla necesita ver la caja vacía primero.
const A_LA_VISTA = 7000

/**
 * «Sabor Express se actualizó», una sola vez por versión (ficha 0010). Va por encima, sin
 * empujar la pantalla: sale y se quita solo, y nadie debe fallar un toque por eso.
 */
export default function AvisoDeActualizada() {
  const [visible, setVisible] = useState(false)
  const [enUso, setEnUso] = useState(false)

  useEffect(() => {
    if (!acabaDeActualizarse()) return
    const salir = setTimeout(() => setVisible(true), ANTES_DE_SALIR)
    return () => clearTimeout(salir)
  }, [])

  // Si alguien está sobre el aviso, con el teclado o el ratón, se espera a que termine.
  useEffect(() => {
    if (!visible || enUso) return
    const quitar = setTimeout(() => setVisible(false), A_LA_VISTA)
    return () => clearTimeout(quitar)
  }, [visible, enUso])

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 top-[calc(var(--orilla-arriba)+0.375rem)] z-50 flex justify-center md:top-18"
    >
      {visible && (
        <div
          onFocus={() => setEnUso(true)}
          onBlur={() => setEnUso(false)}
          onMouseEnter={() => setEnUso(true)}
          onMouseLeave={() => setEnUso(false)}
          className="pointer-events-auto flex items-center gap-2 rounded-campo border border-recetas bg-recetas-suave pl-4 text-sm font-semibold shadow-tarjeta"
        >
          <p>
            Sabor Express se actualizó <span aria-hidden>✓</span>
          </p>
          <button
            type="button"
            aria-label="Cerrar el aviso"
            onClick={() => setVisible(false)}
            className="grid size-11 place-items-center"
          >
            <IconX size={20} aria-hidden />
          </button>
        </div>
      )}
    </div>
  )
}
