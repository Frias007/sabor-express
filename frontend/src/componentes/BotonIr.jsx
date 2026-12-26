import { IconNavigation } from '@tabler/icons-react'
import { useState } from 'react'
import Hoja from './Hoja.jsx'
import MediosDeTransporte from './MediosDeTransporte.jsx'

/** Botón «Ir»: pregunta el medio de transporte y abre la ruta (Figura 7). */
export default function BotonIr({ restaurante, className = '' }) {
  const [abierta, setAbierta] = useState(false)
  const cerrar = () => setAbierta(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierta(true)}
        aria-label={`Ir a ${restaurante.nombre}`}
        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-campo bg-marca px-4 font-semibold text-white hover:brightness-95 ${className}`}
      >
        <IconNavigation size={20} aria-hidden />
        Ir
      </button>
      {abierta && (
        <Hoja titulo="¿Cómo vas?" alCerrar={cerrar}>
          <MediosDeTransporte ubicacion={restaurante.ubicacion} alElegir={cerrar} />
        </Hoja>
      )}
    </>
  )
}
