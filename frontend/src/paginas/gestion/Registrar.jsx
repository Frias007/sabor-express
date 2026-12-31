import { IconBuildingStore } from '@tabler/icons-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import Aviso from '../../componentes/Aviso.jsx'
import Boton from '../../componentes/Boton.jsx'
import { AreaDeTexto, Campo } from '../../componentes/Campo.jsx'
import { Esperando } from '../../componentes/Datos.jsx'
import Formulario from '../../componentes/Formulario.jsx'
import Hoja from '../../componentes/Hoja.jsx'
import Volver from '../../componentes/Volver.jsx'
import { obtenerLocalesSinDueno, reclamarLocal, registrarLocal } from '../../lib/api.js'
import { useSesion } from '../../lib/sesion.js'
import { sinAcentos } from '../../lib/textos.js'
import { useConsulta } from '../../lib/useConsulta.js'
import { useEnvio } from '../../lib/useEnvio.js'
import FormularioDelLocal from './FormularioDelLocal.jsx'

/** Quien reclama explica cómo comprobarlo. Solo lo lee el administrador. */
function HojaDeReclamo({ local, alCerrar }) {
  const navegar = useNavigate()
  const envio = useEnvio(reclamarLocal)
  const [mensaje, setMensaje] = useState('')

  const enviar = async () => {
    const { ok } = await envio.enviar({ restaurante_id: local.id, mensaje })
    if (ok) navegar('/gestion/dueno', { replace: true })
  }

  return (
    <Hoja titulo={`¿${local.nombre} es tuyo?`} alCerrar={alCerrar}>
      <Formulario
        envio={envio}
        alEnviar={enviar}
        alCancelar={alCerrar}
        boton="Sí, es mío"
        area="gestion"
      >
        <p>
          El equipo va a revisar tu reclamo. Cuando lo apruebe, podrás actualizar el local desde tu
          panel.
        </p>
        <AreaDeTexto
          etiqueta="¿Cómo podemos comprobarlo?"
          ayuda="Solo lo lee el administrador. No escribas tu cédula."
          placeholder="Soy el encargado. Pueden llamar al teléfono del local y preguntar por mí."
          rows={3}
          maxLength={500}
          valor={mensaje}
          alCambiar={setMensaje}
          error={envio.errores.mensaje}
        />
      </Formulario>
    </Hoja>
  )
}

/** Primero se busca si el local ya aparece: así no se registra dos veces. */
function Reclamar({ registrarNuevo }) {
  const [texto, setTexto] = useState('')
  const [elegido, setElegido] = useState(null)
  const consulta = useConsulta(obtenerLocalesSinDueno)
  const locales = consulta.datos ?? []
  const encontrados = locales.filter(({ nombre }) =>
    sinAcentos(nombre).includes(sinAcentos(texto.trim())),
  )

  return (
    <div className="grid max-w-2xl gap-4">
      <Campo
        etiqueta="Busca tu local por su nombre"
        type="search"
        valor={texto}
        alCambiar={setTexto}
      />
      <Esperando consulta={consulta} />
      <ul className="grid gap-2">
        {encontrados.map(({ id, nombre, direccion }) => (
          <li
            key={id}
            className="flex items-center justify-between gap-4 rounded-tarjeta border border-borde p-3 pl-4"
          >
            <span className="min-w-0">
              <strong className="block font-semibold">{nombre}</strong>
              <span className="text-sm text-tinta-suave">{direccion}</span>
            </span>
            <Boton
              area="gestion"
              variante="borde"
              onClick={() => setElegido({ id, nombre })}
              className="shrink-0"
              aria-label={`Reclamar ${nombre}`}
            >
              Es mío
            </Boton>
          </li>
        ))}
      </ul>
      {locales.length > 0 && encontrados.length === 0 && (
        <p className="text-tinta-suave">No aparece ningún local con ese nombre.</p>
      )}
      <div className="rounded-tarjeta bg-gestion-suave p-4">
        <p className="mb-3 font-medium">¿No está en la lista?</p>
        <Boton area="gestion" Icono={IconBuildingStore} onClick={registrarNuevo}>
          Registrar un local nuevo
        </Boton>
      </div>

      {elegido && <HojaDeReclamo local={elegido} alCerrar={() => setElegido(null)} />}
    </div>
  )
}

/** Registrar o reclamar un restaurante (RF-19). Queda Pendiente hasta su aprobación. */
export default function Registrar() {
  const navegar = useNavigate()
  const { usuario } = useSesion()
  const [nuevo, setNuevo] = useState(false)
  const envio = useEnvio(registrarLocal)

  const registrar = async (datos) => {
    const { ok, datos: creado } = await envio.enviar(datos)
    if (ok) navegar(`/gestion/dueno?local=${creado.id}`, { replace: true })
    return ok
  }

  return (
    <>
      <title>Registrar mi restaurante · Sabor Express</title>
      <Volver destino="/cuenta" />
      <h1 className="mt-1 text-2xl font-semibold">
        {nuevo ? 'Registrar un local nuevo' : '¿Tu local ya aparece?'}
      </h1>
      <p className="mt-1 mb-5 max-w-2xl text-tinta-suave">
        {nuevo
          ? 'Lo revisamos antes de publicarlo, para que solo aparezcan negocios reales. Luego podrás cargar fotos, horario y menú.'
          : 'Si ya está en Sabor Express, reclámalo. Si no, regístralo.'}
      </p>
      {usuario.rol === 'ADMINISTRADOR' ? (
        <Aviso tipo="nota">
          Una cuenta de administrador no puede tener locales. Entra con otra cuenta.
        </Aviso>
      ) : nuevo ? (
        <FormularioDelLocal envio={envio} alEnviar={registrar} boton="Enviar a revisión" />
      ) : (
        <Reclamar registrarNuevo={() => setNuevo(true)} />
      )}
    </>
  )
}
