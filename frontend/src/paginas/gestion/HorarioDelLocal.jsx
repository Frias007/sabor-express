import { IconPlus, IconTrash } from '@tabler/icons-react'
import { useState } from 'react'
import { useOutletContext } from 'react-router'
import Boton from '../../componentes/Boton.jsx'
import { MensajeDeError } from '../../componentes/Campo.jsx'
import Formulario from '../../componentes/Formulario.jsx'
import { guardarHorario } from '../../lib/api.js'
import { nombreDelDia } from '../../lib/formatos.js'
import { useEnvio } from '../../lib/useEnvio.js'
import { useGuardado } from '../../lib/useGuardado.js'

const DIAS = [0, 1, 2, 3, 4, 5, 6]

/** Aclara los dos casos que suelen confundir. */
function aclaracion({ abre, cierra }) {
  if (!abre || !cierra) return null
  if (abre === cierra) return 'Abierto las 24 horas.'
  return cierra < abre ? 'Cierra al día siguiente.' : null
}

function Hora({ etiqueta, valor, alCambiar }) {
  return (
    <label className="min-w-0">
      <span className="mb-1 block text-sm">{etiqueta}</span>
      {/* El borde va en esta caja y no en el campo. El iPhone le da a la hora un ancho propio, y
          así, aunque no quepa, no se monta sobre la de al lado. */}
      <span className="flex h-12 overflow-hidden rounded-campo border border-borde-campo bg-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-cuenta">
        <input
          type="time"
          value={valor}
          onChange={(evento) => alCambiar(evento.target.value)}
          // En 360 px el reloj del navegador tapa la hora; se quita y se toca la hora misma.
          className="h-full w-full min-w-0 appearance-none bg-transparent px-2 outline-none max-sm:[&::-webkit-calendar-picker-indicator]:hidden"
        />
      </span>
    </label>
  )
}

/** Horario por día, con uno o varios turnos (RF-20, tabla horario_restaurante). */
export default function HorarioDelLocal() {
  const local = useOutletContext()
  const envio = useEnvio(guardarHorario)
  // Una lista de turnos por cada día, de lunes a domingo.
  const [semana, setSemana] = useState(() =>
    DIAS.map((dia) =>
      local.horarios
        .filter((fila) => fila.dia === dia)
        .map(({ abre, cierra }) => ({ abre, cierra }))
        .toSorted((a, b) => a.abre.localeCompare(b.abre)),
    ),
  )

  // Un local recién registrado no tiene horario: ahí el botón no puede decir «Guardado».
  const { comparar, anotar } = useGuardado(semana, local.horarios.length > 0)

  const cambiarDia = (dia, turnos) => setSemana(semana.with(dia, turnos))

  const guardar = async () => {
    const horarios = semana.flatMap((turnos, dia) => turnos.map((turno) => ({ dia, ...turno })))
    const { ok } = await envio.enviar({ restaurante_id: local.id, horarios })
    if (ok) anotar(semana)
  }

  return (
    <section className="max-w-2xl">
      <h2 className="text-xl font-semibold">Horario</h2>
      <p className="mt-1 mb-4 text-sm text-tinta-suave">
        Si cierras después de medianoche, escribe la hora tal cual: de 6:00 p. m. a 2:00 a. m.
      </p>
      <Formulario
        envio={envio}
        alEnviar={guardar}
        boton="Guardar horario"
        area="gestion"
        guardado={comparar(semana)}
      >
        <ul className="grid gap-3">
          {semana.map((turnos, dia) => (
            <li key={dia} className="rounded-tarjeta border border-borde p-4">
              <div className="flex min-h-11 items-center justify-between gap-3">
                <h3 className="font-semibold capitalize">{nombreDelDia(dia)}</h3>
                {turnos.length === 0 && <span className="text-tinta-suave">Cerrado</span>}
                <Boton
                  area="gestion"
                  variante="texto"
                  Icono={IconPlus}
                  aria-label={`Agregar un turno el ${nombreDelDia(dia)}`}
                  onClick={() => cambiarDia(dia, [...turnos, { abre: '', cierra: '' }])}
                  className="-mr-2 text-sm"
                >
                  Turno
                </Boton>
              </div>
              {turnos.map((turno, posicion) => {
                const editar = (cambio) =>
                  cambiarDia(dia, turnos.with(posicion, { ...turno, ...cambio }))
                return (
                  <div key={posicion} className="mt-2">
                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-3">
                      <Hora
                        etiqueta="Abre"
                        valor={turno.abre}
                        alCambiar={(abre) => editar({ abre })}
                      />
                      <Hora
                        etiqueta="Cierra"
                        valor={turno.cierra}
                        alCambiar={(cierra) => editar({ cierra })}
                      />
                      <button
                        type="button"
                        aria-label={`Quitar el turno ${posicion + 1} del ${nombreDelDia(dia)}`}
                        onClick={() => cambiarDia(dia, turnos.toSpliced(posicion, 1))}
                        className="-mr-2 grid h-12 w-11 place-items-center rounded-campo text-tinta-suave hover:text-error"
                      >
                        <IconTrash size={20} aria-hidden />
                      </button>
                    </div>
                    {aclaracion(turno) && (
                      <p className="mt-1 text-sm text-tinta-suave">{aclaracion(turno)}</p>
                    )}
                  </div>
                )
              })}
              {dia === 0 && turnos.length > 0 && (
                <Boton
                  variante="texto"
                  area="gestion"
                  onClick={() => setSemana(DIAS.map(() => turnos))}
                  className="-mb-2 -ml-2 text-sm"
                >
                  Usar este horario todos los días
                </Boton>
              )}
            </li>
          ))}
        </ul>
        <MensajeDeError>{envio.errores.horarios}</MensajeDeError>
      </Formulario>
    </section>
  )
}
