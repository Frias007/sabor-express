import { useEffect, useMemo } from 'react'
import { Outlet } from 'react-router'
import Aviso from '../../componentes/Aviso.jsx'
import { Cargando } from '../../componentes/Datos.jsx'
import {
  entrarComoEjemplo,
  obtenerCuentasDeEjemplo,
  obtenerSesionDeEjemplo,
} from '../../lib/apiDeGestion.js'
import { ContextoSesion } from '../../lib/sesion.js'
import { useConsulta } from '../../lib/useConsulta.js'

/**
 * Los paneles se conectan con la API en el Hilo 10. Hasta entonces se muestran con una
 * persona y unos locales de ejemplo, y un aviso lo dice. Después, este archivo se borra.
 */
export default function DeMuestra({ roles }) {
  const { datos: usuario } = useConsulta(obtenerSesionDeEjemplo)
  const { datos: cuentas } = useConsulta(obtenerCuentasDeEjemplo)
  const esElPapel = roles.includes(usuario?.rol)
  const suplente = cuentas?.find(({ rol }) => roles.includes(rol))

  useEffect(() => {
    if (usuario !== undefined && !esElPapel && suplente) entrarComoEjemplo({ id: suplente.id })
  }, [usuario, esElPapel, suplente])

  const sesion = useMemo(() => ({ usuario }), [usuario])
  if (!esElPapel) return <Cargando />

  return (
    <ContextoSesion value={sesion}>
      <Aviso tipo="nota" className="mb-5">
        <strong className="font-semibold">Vista de muestra.</strong> Este panel todavía usa datos de
        ejemplo: lo que hagas aquí no se guarda ni lo ve nadie más.
      </Aviso>
      <Outlet />
    </ContextoSesion>
  )
}
