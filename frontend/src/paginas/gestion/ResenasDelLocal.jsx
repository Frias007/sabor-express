import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router'
import Boton from '../../componentes/Boton.jsx'
import { AreaDeTexto } from '../../componentes/Campo.jsx'
import { Esperando, Valoracion } from '../../componentes/Datos.jsx'
import Formulario from '../../componentes/Formulario.jsx'
import Resena from '../../componentes/Resena.jsx'
import { obtenerResenas, responderResena } from '../../lib/api.js'
import { useConsulta } from '../../lib/useConsulta.js'
import { useEnvio } from '../../lib/useEnvio.js'

function Responder({ resena, alCerrar }) {
  const envio = useEnvio(responderResena)
  const [texto, setTexto] = useState('')
  const enviar = async () => {
    const { ok } = await envio.enviar({ resena_id: resena.id, texto })
    if (ok) alCerrar()
  }
  return (
    <div className="mt-3 rounded-campo bg-gestion-suave p-4">
      <Formulario
        envio={envio}
        alEnviar={enviar}
        alCancelar={alCerrar}
        boton="Publicar respuesta"
        area="gestion"
      >
        <AreaDeTexto
          etiqueta={`Tu respuesta a ${resena.autor}`}
          ayuda="Solo puedes responder una vez por reseña. Todos la verán."
          rows={3}
          maxLength={1000}
          valor={texto}
          alCambiar={setTexto}
          error={envio.errores.texto}
        />
      </Formulario>
    </div>
  )
}

/** El dueño responde las reseñas, pero no puede borrarlas (RF-21, RN-03). */
export default function ResenasDelLocal() {
  const local = useOutletContext()
  const [abierta, setAbierta] = useState(null)
  const consulta = useConsulta(
    obtenerResenas,
    useMemo(() => ({ id: local.id }), [local.id]),
  )
  const { datos: resenas } = consulta

  return (
    <section className="max-w-2xl">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 className="text-xl font-semibold">Lo que dicen tus clientes</h2>
        <Valoracion restaurante={local} />
      </div>
      <p className="mt-1 text-sm text-tinta-suave">
        Puedes responder cada reseña una vez. No se pueden borrar: por eso la gente confía en ellas.
      </p>
      <Esperando consulta={consulta} />
      {resenas?.length === 0 && (
        <p className="mt-4 rounded-tarjeta bg-superficie px-5 py-6 text-center text-tinta-suave">
          Todavía no tienes reseñas.
        </p>
      )}
      <div className="divide-y divide-borde">
        {resenas?.map((resena) => (
          <Resena key={resena.id} resena={resena} local={local.nombre}>
            {!resena.respuesta &&
              (abierta === resena.id ? (
                <Responder resena={resena} alCerrar={() => setAbierta(null)} />
              ) : (
                <Boton
                  area="gestion"
                  variante="borde"
                  aria-label={`Responder a ${resena.autor}`}
                  onClick={() => setAbierta(resena.id)}
                  className="mt-3"
                >
                  Responder
                </Boton>
              ))}
          </Resena>
        ))}
      </div>
    </section>
  )
}
