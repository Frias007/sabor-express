import { useNavigate } from 'react-router'
import { useEnvio } from '../lib/useEnvio.js'
import Aviso from './Aviso.jsx'
import Boton from './Boton.jsx'
import Hoja from './Hoja.jsx'

/**
 * Pregunta antes de un paso delicado. «accion» es una función de api.js; si trae
 * «destino», al terminar lleva a esa pantalla.
 */
export default function Confirmar({
  titulo,
  texto,
  boton,
  variante = 'peligro',
  area = 'gestion',
  accion,
  pedido,
  destino,
  alCerrar,
}) {
  const navegar = useNavigate()
  const envio = useEnvio(accion)
  const aceptar = async () => {
    const { ok } = await envio.enviar(pedido)
    if (!ok) return
    if (destino) navegar(destino, { replace: true })
    else alCerrar()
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
        <Boton variante={variante} area={area} onClick={aceptar} disabled={envio.enviando}>
          {boton}
        </Boton>
      </div>
    </Hoja>
  )
}
