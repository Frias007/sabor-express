import { IconMapPin, IconPhone } from '@tabler/icons-react'
import { useOutletContext } from 'react-router'
import { enlaceDeLlamada, enTelefono, horarioSemanal } from '../../lib/formatos.js'
import Galeria from './Galeria.jsx'

function Horario({ filas, hoy }) {
  return (
    <dl>
      {horarioSemanal(filas).map(({ dia, nombre, turnos }) => (
        <div
          key={dia}
          aria-current={dia === hoy ? 'date' : undefined}
          className={`flex justify-between gap-4 rounded-campo px-3 py-2 ${
            dia === hoy ? 'bg-marca-suave font-semibold' : ''
          }`}
        >
          <dt className="capitalize">
            {nombre}
            {dia === hoy && <span className="normal-case"> (hoy)</span>}
          </dt>
          <dd className="text-right">
            {turnos.map((turno) => (
              <span key={turno} className="block">
                {turno}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Perfil: fotos, descripción, dirección, teléfono y horario (RF-05). */
export default function Perfil() {
  const { nombre, descripcion, direccion, telefono, fotos, horarios, horario_ahora } =
    useOutletContext()

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
      <Galeria fotos={fotos} nombre={nombre} />

      <div className="grid content-start gap-6">
        <p>{descripcion}</p>

        <ul className="grid gap-1">
          <li className="flex min-h-11 items-center gap-3">
            <IconMapPin size={22} className="shrink-0 text-marca" aria-hidden />
            <span>
              <span className="sr-only">Dirección: </span>
              {direccion}
            </span>
          </li>
          <li>
            <a
              href={enlaceDeLlamada(telefono)}
              className="flex min-h-11 items-center gap-3"
            >
              <IconPhone size={22} className="shrink-0 text-marca" aria-hidden />
              <span className="underline underline-offset-4">
                <span className="sr-only">Llamar al </span>
                {enTelefono(telefono)}
              </span>
            </a>
          </li>
        </ul>

        <section>
          <h2 className="mb-2 text-xl font-semibold">Horario</h2>
          {horarios.length > 0 ? (
            <Horario filas={horarios} hoy={horario_ahora.hoy} />
          ) : (
            <p className="text-tinta-suave">El local todavía no publica su horario.</p>
          )}
        </section>
      </div>
    </div>
  )
}
