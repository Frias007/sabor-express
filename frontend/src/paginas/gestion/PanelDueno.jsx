import { IconPlus } from '@tabler/icons-react'
import { Outlet, useSearchParams } from 'react-router'
import Aviso from '../../componentes/Aviso.jsx'
import Boton from '../../componentes/Boton.jsx'
import { Lista } from '../../componentes/Campo.jsx'
import { Esperando } from '../../componentes/Datos.jsx'
import Pestanas from '../../componentes/Pestanas.jsx'
import Volver from '../../componentes/Volver.jsx'
import { obtenerMisLocales } from '../../lib/api.js'
import { useConsulta } from '../../lib/useConsulta.js'
import EstadoDelRegistro from './EstadoDelRegistro.jsx'

const PARTES = [
  { ruta: '/gestion/dueno', nombre: 'Local' },
  { ruta: '/gestion/dueno/horario', nombre: 'Horario' },
  { ruta: '/gestion/dueno/menu', nombre: 'Menú' },
  { ruta: '/gestion/dueno/resenas', nombre: 'Reseñas' },
]

// Qué significa cada estado para el dueño (Figura 15).
const EXPLICACION = {
  PENDIENTE:
    'Tu local está en revisión y nadie lo ve todavía. Mientras tanto, carga tus fotos, tu horario y tu menú.',
  RECHAZADO:
    'No pudimos aprobar tu local porque faltan datos o no se pudieron comprobar. Corrígelos aquí en «Local» y guarda para enviarlo otra vez.',
  SUSPENDIDO:
    'Tu local está suspendido por incumplir las normas y no aparece en las búsquedas hasta que se resuelva.',
}

function Reclamos({ reclamos }) {
  return reclamos.map(({ id, nombre, estado }) => (
    <Aviso key={id} tipo="nota">
      {estado === 'PENDIENTE'
        ? `Estamos revisando tu reclamo de ${nombre}. Cuando se apruebe, lo verás aquí.`
        : `No pudimos comprobar que ${nombre} sea tuyo, así que el reclamo no se aprobó.`}
    </Aviso>
  ))
}

/** Panel del dueño: elige el local y muestra sus partes (RF-19 a RF-21, Figura 4). */
export default function PanelDueno() {
  const [parametros, setParametros] = useSearchParams()
  const consulta = useConsulta(obtenerMisLocales)
  if (!consulta.datos) return <Esperando consulta={consulta} />

  const { locales, reclamos } = consulta.datos
  const local = locales.find(({ id }) => id === Number(parametros.get('local'))) ?? locales[0]
  const busqueda = locales.length > 1 && local ? `?local=${local.id}` : ''

  return (
    <>
      <title>Panel del dueño · Sabor Express</title>
      <Volver destino="/cuenta" siempre />
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
        <h1 className="text-2xl font-semibold">Panel del dueño</h1>
        <Boton
          area="gestion"
          variante="texto"
          Icono={IconPlus}
          a="/gestion/registrar"
          className="-mx-2"
        >
          Agregar otro local
        </Boton>
      </div>

      <div className="mt-2 grid gap-3">
        <Reclamos reclamos={reclamos} />
        {local && (
          <div className="rounded-tarjeta bg-gestion-suave p-4">
            {locales.length > 1 && (
              <Lista
                etiqueta="Tus locales"
                className="mb-3 max-w-sm"
                opciones={locales.map(({ id, nombre }) => ({ valor: id, nombre }))}
                valor={local.id}
                alCambiar={(id) => setParametros({ local: id }, { replace: true })}
              />
            )}
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-semibold">{local.nombre}</h2>
              <EstadoDelRegistro estado={local.estado} />
            </div>
            {EXPLICACION[local.estado] ? (
              <p className="mt-2 text-sm">{EXPLICACION[local.estado]}</p>
            ) : (
              <Boton
                area="gestion"
                variante="texto"
                a={`/restaurantes/${local.id}`}
                className="-mb-2 -ml-2"
              >
                Ver cómo lo ve la gente
              </Boton>
            )}
          </div>
        )}
      </div>

      {local ? (
        <>
          <Pestanas etiqueta="Partes del panel" area="gestion" opciones={PARTES} busqueda={busqueda} />
          {/* La clave hace que cada local empiece con sus propios formularios. */}
          <Outlet key={local.id} context={local} />
        </>
      ) : (
        <p className="mt-6 text-tinta-suave">
          Todavía no tienes locales aprobados. Puedes registrar uno nuevo cuando quieras.
        </p>
      )}
    </>
  )
}
