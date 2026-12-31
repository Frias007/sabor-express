import { useState } from 'react'
import { useOutletContext } from 'react-router'
import Aviso from '../../componentes/Aviso.jsx'
import { actualizarLocal } from '../../lib/apiDeGestion.js'
import { useEnvio } from '../../lib/useEnvio.js'
import FormularioDelLocal from './FormularioDelLocal.jsx'
import FotosDelLocal from './FotosDelLocal.jsx'

/** Fotos, dirección, teléfono y demás datos del local (RF-20). */
export default function DatosDelLocal() {
  const local = useOutletContext()
  const envio = useEnvio(actualizarLocal)
  const [guardado, setGuardado] = useState(false)

  const guardar = async (datos) => {
    setGuardado(false)
    const { ok } = await envio.enviar({ ...datos, id: local.id })
    setGuardado(ok)
  }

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
        {guardado && <Aviso className="mt-4 max-w-2xl">Listo, guardamos tus datos.</Aviso>}
      </section>
    </div>
  )
}
