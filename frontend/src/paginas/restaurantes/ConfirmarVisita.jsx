import { IconMapPinCheck } from '@tabler/icons-react'
import { useState } from 'react'
import Aviso from '../../componentes/Aviso.jsx'
import Boton from '../../componentes/Boton.jsx'
import BotonConCuenta from '../../componentes/BotonConCuenta.jsx'
import { confirmarVisita } from '../../lib/api.js'
import { enFecha } from '../../lib/formatos.js'
import { useEnvio } from '../../lib/useEnvio.js'

/** «¿Ya llegaste?»: confirma la visita, solo con la sesión iniciada (RF-11, RN-01). */
export default function ConfirmarVisita({ restaurante }) {
  const { id, mi_ultima_visita, mi_resena } = restaurante
  const envio = useEnvio(confirmarVisita)
  const [recienConfirmada, setRecienConfirmada] = useState(false)

  const confirmar = async () => {
    const { ok } = await envio.enviar({ restaurante_id: id })
    if (ok) setRecienConfirmada(true)
  }

  return (
    <section className="rounded-tarjeta bg-marca-suave p-4">
      <h2 className="text-xl font-semibold">¿Ya llegaste?</h2>
      {recienConfirmada ? (
        <>
          <Aviso className="mt-3 border border-recetas">
            <strong className="font-semibold">¡Listo! Tu visita quedó verificada.</strong>
          </Aviso>
          {!mi_resena && (
            <Boton a="../resenas?valorar=1" relative="path" className="mt-3 w-full">
              Contar cómo me fue
            </Boton>
          )}
        </>
      ) : (
        <>
          <p className="mt-1 mb-3 text-sm">
            Confirma tu visita y tu reseña saldrá con el sello «Visita verificada».
            {mi_ultima_visita && ` La última fue el ${enFecha(mi_ultima_visita)}.`}
          </p>
          <BotonConCuenta
            motivo="Para confirmar tu visita necesitas una cuenta."
            Icono={IconMapPinCheck}
            onClick={confirmar}
            disabled={envio.enviando}
            className="w-full"
          >
            Confirmar mi visita
          </BotonConCuenta>
          {envio.error && (
            <Aviso tipo="error" className="mt-3">
              {envio.error}
            </Aviso>
          )}
        </>
      )}
    </section>
  )
}
