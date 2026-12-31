import { useEnvio } from '../lib/useEnvio.js'
import Aviso from './Aviso.jsx'
import Boton from './Boton.jsx'
import Hoja from './Hoja.jsx'

/** Pregunta antes de un paso delicado. «accion» es una función de api.js. */
export default function Confirmar({ titulo, texto, boton, accion, pedido, alCerrar }) {
  const envio = useEnvio(accion)
  const aceptar = async () => {
    const { ok } = await envio.enviar(pedido)
    if (ok) alCerrar()
  }
  return (
    <Hoja titulo={titulo} alCerrar={alCerrar}>
      <p>{texto}</p>
      {envio.error && (
        <Aviso tipo="error" className="mt-4">
          {envio.error}
        </Aviso>
      )}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Boton variante="borde" onClick={alCerrar}>
          Cancelar
        </Boton>
        <Boton variante="peligro" onClick={aceptar} disabled={envio.enviando}>
          {boton}
        </Boton>
      </div>
    </Hoja>
  )
}
