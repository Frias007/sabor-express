import { IconMapPin } from '@tabler/icons-react'
import { useState } from 'react'
import Aviso from '../../componentes/Aviso.jsx'
import Boton from '../../componentes/Boton.jsx'
import Confirmar from '../../componentes/Confirmar.jsx'
import { EtiquetaEjemplo, Esperando } from '../../componentes/Datos.jsx'
import {
  cambiarEstadoDelLocal,
  cambiarEstadoDelReclamo,
  obtenerRestaurantesPorRevisar,
} from '../../lib/api.js'
import { enFecha, enTelefono } from '../../lib/formatos.js'
import { enlaceDePunto } from '../../lib/googleMaps.js'
import { useConsulta } from '../../lib/useConsulta.js'
import { useEnvio } from '../../lib/useEnvio.js'
import EstadoDelRegistro from './EstadoDelRegistro.jsx'

/** Todo lo que hace falta para decidir si un local es real. */
function LocalPendiente({ local, enviando, aprobar, rechazar }) {
  const datos = [
    ['Dueño', local.dueno],
    ['Dirección', local.direccion],
    ['Teléfono', enTelefono(local.telefono)],
    ['Tipo de comida', local.categorias.map(({ nombre }) => nombre).join(', ')],
    ['Delivery', local.ofrece_delivery ? 'Sí' : 'No'],
  ]
  return (
    <article className="rounded-tarjeta border border-borde p-4 shadow-tarjeta">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="grow font-semibold">{local.nombre}</h3>
        {local.es_ejemplo && <EtiquetaEjemplo />}
        <EstadoDelRegistro estado={local.estado} />
      </div>
      <p className="mt-1">{local.descripcion}</p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        {datos.map(([nombre, valor]) => (
          <div key={nombre} className="contents">
            <dt className="text-tinta-suave">{nombre}</dt>
            <dd className="min-w-0 break-words">{valor}</dd>
          </div>
        ))}
      </dl>
      <a
        href={enlaceDePunto(local.ubicacion)}
        target="_blank"
        rel="noreferrer"
        className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-gestion underline underline-offset-4"
      >
        <IconMapPin size={18} aria-hidden />
        Ver el punto en Google Maps
      </a>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <Boton variante="peligro" disabled={enviando} onClick={rechazar}>
          Rechazar
        </Boton>
        <Boton area="gestion" disabled={enviando} onClick={aprobar}>
          Aprobar
        </Boton>
      </div>
    </article>
  )
}

function Reclamo({ reclamo, enviando, decidir }) {
  const { local, persona, correo, mensaje, fecha } = reclamo
  return (
    <article className="rounded-tarjeta border border-borde p-4 shadow-tarjeta">
      <h3 className="font-semibold">
        {persona} dice que {local} es su local
      </h3>
      <p className="mt-1 text-sm break-words text-tinta-suave">
        {correo} · {enFecha(fecha)}
      </p>
      <p className="mt-2 rounded-campo bg-gestion-suave p-3 text-sm break-words whitespace-pre-line">
        {mensaje}
      </p>
      <p className="mt-2 text-sm">
        Si lo apruebas, podrá actualizar el local y responder sus reseñas.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Boton variante="peligro" disabled={enviando} onClick={() => decidir('RECHAZADO')}>
          Rechazar
        </Boton>
        <Boton area="gestion" disabled={enviando} onClick={() => decidir('APROBADO')}>
          Aprobar
        </Boton>
      </div>
    </article>
  )
}

/** Fila corta para los locales que ya se revisaron. */
function LocalRevisado({ local, enviando, boton, alTocar }) {
  return (
    <li className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <strong className="font-semibold">{local.nombre}</strong>
          <EstadoDelRegistro estado={local.estado} />
          {local.es_ejemplo && <EtiquetaEjemplo />}
        </div>
        <p className="text-sm text-tinta-suave">{local.dueno ?? 'Sin dueño todavía'}</p>
      </div>
      {boton && (
        <Boton
          area="gestion"
          variante="texto"
          aria-label={`${boton} ${local.nombre}`}
          disabled={enviando}
          onClick={alTocar}
          className="-mr-2 text-sm"
        >
          {boton}
        </Boton>
      )}
    </li>
  )
}

const DECISIONES = {
  RECHAZADO: {
    titulo: (nombre) => `¿Rechazar ${nombre}?`,
    texto: 'Su dueño verá que faltan datos o que no se pudieron comprobar, y podrá corregirlos.',
    boton: 'Rechazar',
  },
  SUSPENDIDO: {
    titulo: (nombre) => `¿Suspender ${nombre}?`,
    texto: 'Dejará de aparecer en las búsquedas hasta que lo reactives.',
    boton: 'Suspender',
  },
}

/** Aprobar, rechazar o suspender restaurantes (RF-22, RN-06, Figura 15). */
export default function AprobarLocales() {
  const consulta = useConsulta(obtenerRestaurantesPorRevisar)
  const [decision, setDecision] = useState(null)
  const cambio = useEnvio(cambiarEstadoDelLocal)
  const reclamo = useEnvio(cambiarEstadoDelReclamo)

  const { datos } = consulta
  if (!datos) return <Esperando consulta={consulta} />

  const enEstado = (...estados) =>
    datos.restaurantes.filter(({ estado }) => estados.includes(estado))
  const pendientes = enEstado('PENDIENTE')
  const revisados = [...enEstado('SUSPENDIDO', 'RECHAZADO'), ...enEstado('ACTIVO')]
  const error = cambio.error ?? reclamo.error
  const enviando = cambio.enviando || reclamo.enviando

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <section>
        <h2 className="mb-3 text-xl font-semibold">Por aprobar</h2>
        {error && (
          <Aviso tipo="error" className="mb-3">
            {error}
          </Aviso>
        )}
        {pendientes.length + datos.reclamos.length === 0 && (
          <p className="rounded-tarjeta bg-superficie px-5 py-6 text-center text-tinta-suave">
            Estás al día. No hay locales por revisar.
          </p>
        )}
        <div className="grid gap-3">
          {pendientes.map((local) => (
            <LocalPendiente
              key={local.id}
              local={local}
              enviando={enviando}
              aprobar={() => cambio.enviar({ id: local.id, estado: 'ACTIVO' })}
              rechazar={() => setDecision({ local, estado: 'RECHAZADO' })}
            />
          ))}
          {datos.reclamos.map((fila) => (
            <Reclamo
              key={fila.id}
              reclamo={fila}
              enviando={enviando}
              decidir={(estado) => reclamo.enviar({ id: fila.id, estado })}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Ya revisados</h2>
        <ul className="divide-y divide-borde">
          {revisados.map((local) => (
            <LocalRevisado
              key={local.id}
              local={local}
              enviando={enviando}
              {...(local.estado === 'ACTIVO' && {
                boton: 'Suspender',
                alTocar: () => setDecision({ local, estado: 'SUSPENDIDO' }),
              })}
              {...(local.estado === 'SUSPENDIDO' && {
                boton: 'Reactivar',
                alTocar: () => cambio.enviar({ id: local.id, estado: 'ACTIVO' }),
              })}
            />
          ))}
        </ul>
      </section>

      {decision && (
        <Confirmar
          titulo={DECISIONES[decision.estado].titulo(decision.local.nombre)}
          texto={DECISIONES[decision.estado].texto}
          boton={DECISIONES[decision.estado].boton}
          accion={cambiarEstadoDelLocal}
          pedido={{ id: decision.local.id, estado: decision.estado }}
          alCerrar={() => setDecision(null)}
        />
      )}
    </div>
  )
}
