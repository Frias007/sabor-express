import { useState } from 'react'
import { useEnvio } from '../lib/useEnvio.js'
import { AreaDeTexto } from './Campo.jsx'
import { ElegirEstrellas } from './Estrellas.jsx'
import Formulario from './Formulario.jsx'
import Hoja from './Hoja.jsx'

/** Estrellas y comentario, para un restaurante (RF-12) o una receta (RF-17). */
export default function FormularioDeOpinion({
  titulo,
  pregunta,
  ayuda,
  area,
  accion,
  pedido,
  alTerminar,
  alCerrar,
  children,
}) {
  const envio = useEnvio(accion)
  const [estrellas, setEstrellas] = useState(0)
  const [comentario, setComentario] = useState('')

  const publicar = async () => {
    const { ok } = await envio.enviar({ ...pedido, estrellas, comentario })
    if (ok) alTerminar()
  }

  return (
    <Hoja titulo={titulo} alCerrar={alCerrar}>
      <Formulario envio={envio} alEnviar={publicar} boton="Publicar" area={area}>
        {children}
        <ElegirEstrellas
          valor={estrellas}
          alCambiar={setEstrellas}
          error={envio.errores.estrellas}
        />
        <AreaDeTexto
          etiqueta={pregunta}
          ayuda={ayuda}
          maxLength={1000}
          valor={comentario}
          alCambiar={setComentario}
          error={envio.errores.comentario}
        />
      </Formulario>
    </Hoja>
  )
}
