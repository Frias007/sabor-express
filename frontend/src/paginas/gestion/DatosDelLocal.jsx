import { useOutletContext } from 'react-router'
import { actualizarLocal } from '../../lib/api.js'
import { useEnvio } from '../../lib/useEnvio.js'
import FormularioDelLocal from './FormularioDelLocal.jsx'
import FotosDelLocal from './FotosDelLocal.jsx'

/** Fotos, dirección, teléfono y demás datos del local (RF-20). */
export default function DatosDelLocal() {
  const local = useOutletContext()
  const envio = useEnvio(actualizarLocal)
  const guardar = async (datos) => (await envio.enviar({ ...datos, id: local.id })).ok

  return (
    <div className="grid gap-8">
      <FotosDelLocal local={local} />
      <section>
        <h2 className="mb-3 text-xl font-semibold">Datos del local</h2>
        <FormularioDelLocal
          local={local}
          envio={envio}
          alEnviar={guardar}
          boton={local.estado === 'RECHAZADO' ? 'Guardar y enviar a revisión' : 'Guardar datos'}
        />
      </section>
    </div>
  )
}
