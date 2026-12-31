import { Outlet } from 'react-router'
import Pestanas from '../../componentes/Pestanas.jsx'
import Volver from '../../componentes/Volver.jsx'
import { obtenerResenasReportadas, obtenerRestaurantesPorRevisar } from '../../lib/api.js'
import { useConsulta } from '../../lib/useConsulta.js'

/** Panel del administrador, con sus tres tareas de la Figura 5 (RF-22 a RF-24). */
export default function PanelAdministrador() {
  const { datos: locales } = useConsulta(obtenerRestaurantesPorRevisar)
  const { datos: reportadas } = useConsulta(obtenerResenasReportadas)

  const pendientes = locales
    ? locales.reclamos.length +
      locales.restaurantes.filter(({ estado }) => estado === 'PENDIENTE').length
    : 0

  return (
    <>
      <title>Panel del administrador · Sabor Express</title>
      <Volver destino="/cuenta" siempre />
      <h1 className="mt-1 text-2xl font-semibold">Panel del administrador</h1>
      <Pestanas
        etiqueta="Partes del panel"
        area="gestion"
        opciones={[
          { ruta: '/gestion/administrador', nombre: 'Locales', aviso: pendientes },
          {
            ruta: '/gestion/administrador/reportes',
            nombre: 'Reportes',
            aviso: reportadas?.length ?? 0,
          },
          { ruta: '/gestion/administrador/contenido', nombre: 'Contenido' },
        ]}
      />
      <Outlet />
    </>
  )
}
