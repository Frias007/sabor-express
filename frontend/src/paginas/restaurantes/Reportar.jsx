import { useState } from 'react'
import { AreaDeTexto, Pildoras } from '../../componentes/Campo.jsx'
import Formulario from '../../componentes/Formulario.jsx'
import Hoja from '../../componentes/Hoja.jsx'
import { reportarResena } from '../../lib/api.js'
import { useEnvio } from '../../lib/useEnvio.js'

const MOTIVOS = [
  { valor: 'falsa', nombre: 'Es falsa' },
  { valor: 'ofensiva', nombre: 'Es ofensiva' },
]

/** Reportar una reseña falsa u ofensiva (RF-13). La decide un administrador. */
export default function Reportar({ resena, alCerrar, alTerminar }) {
  const envio = useEnvio(reportarResena)
  const [motivo, setMotivo] = useState(null)
  const [detalle, setDetalle] = useState('')

  const enviar = async () => {
    const { ok } = await envio.enviar({ resena_id: resena.id, motivo, detalle })
    if (!ok) return
    alTerminar()
    alCerrar()
  }

  return (
    <Hoja titulo={`Reportar la reseña de ${resena.autor}`} alCerrar={alCerrar}>
      <Formulario envio={envio} alEnviar={enviar} boton="Enviar reporte">
        <Pildoras
          titulo="¿Qué tiene de malo?"
          opciones={MOTIVOS}
          elegidas={[motivo]}
          alCambiar={([elegido]) => setMotivo(elegido)}
          error={envio.errores.motivo}
        />
        <AreaDeTexto
          etiqueta="Cuéntanos más (si quieres)"
          rows={3}
          maxLength={180}
          valor={detalle}
          alCambiar={setDetalle}
          error={envio.errores.detalle}
        />
        <p className="text-sm text-tinta-suave">
          La reseña sigue publicada hasta que un administrador la revise.
        </p>
      </Formulario>
    </Hoja>
  )
}
