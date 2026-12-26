import { useState } from 'react'
import { useLocation } from 'react-router'
import { useSesion } from '../lib/sesion.js'
import Boton from './Boton.jsx'
import Hoja from './Hoja.jsx'

/**
 * Botón para algo que requiere cuenta (Figuras 7, 8 y 10). Con la sesión iniciada
 * hace su trabajo. A un visitante lo invita a entrar y, al terminar, lo trae de
 * vuelta a «volver» (o a la misma pantalla).
 */
export default function BotonConCuenta({ motivo, volver, onClick, ...boton }) {
  const { usuario } = useSesion()
  const { pathname, search } = useLocation()
  const [invitando, setInvitando] = useState(false)
  const destino = `?${new URLSearchParams({ volver: volver ?? pathname + search })}`

  return (
    <>
      <Boton {...boton} onClick={usuario ? onClick : () => setInvitando(true)} />
      {invitando && (
        <Hoja titulo="Primero, tu cuenta" alCerrar={() => setInvitando(false)}>
          <p>{motivo} Crearla es gratis y toma un minuto.</p>
          <div className="mt-6 grid gap-3">
            <Boton area="cuenta" a={`/cuenta/registrarse${destino}`} className="min-h-12">
              Crear mi cuenta
            </Boton>
            <Boton variante="borde" a={`/cuenta/entrar${destino}`} className="min-h-12">
              Ya tengo cuenta
            </Boton>
          </div>
        </Hoja>
      )}
    </>
  )
}
