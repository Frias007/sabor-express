import { IconStar } from '@tabler/icons-react'
import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import Aviso from '../../componentes/Aviso.jsx'
import BotonConCuenta from '../../componentes/BotonConCuenta.jsx'
import FormularioDeOpinion from '../../componentes/FormularioDeOpinion.jsx'
import { VisitaVerificada } from '../../componentes/Resena.jsx'
import { dejarResena } from '../../lib/api.js'
import { useSesion } from '../../lib/sesion.js'

/**
 * Botón «Valorar» y su formulario (RF-12, Figura 8). Que esté abierto se guarda en la
 * dirección (?valorar=1): así, quien tuvo que iniciar sesión vuelve directo a él.
 */
export default function Valorar({ restaurante }) {
  const { id, nombre, es_mio, mi_resena, mi_ultima_visita } = restaurante
  const { usuario } = useSesion()
  const { pathname } = useLocation()
  const [parametros, setParametros] = useSearchParams()
  const [publicada, setPublicada] = useState(false)

  const abrir = () => setParametros({ valorar: '1' }, { replace: true })
  const cerrar = () => setParametros({}, { replace: true })

  if (mi_resena?.estado === 'OCULTA') {
    return (
      <Aviso tipo="nota">
        El equipo revisó tu reseña y la ocultó por no cumplir las normas de la comunidad.
      </Aviso>
    )
  }
  if (mi_resena || publicada) {
    return (
      <Aviso>
        {publicada ? '¡Gracias! Tu reseña ya está publicada.' : 'Ya dejaste tu reseña de este local.'}
      </Aviso>
    )
  }

  // Así nadie infla su propia nota (ficha 0006). Django también lo rechaza.
  if (es_mio) {
    return (
      <Aviso tipo="nota">
        Este local es tuyo: puedes responder las reseñas, pero no dejar una.
      </Aviso>
    )
  }

  return (
    <>
      <BotonConCuenta
        motivo="Para dejar tu reseña necesitas una cuenta."
        volver={`${pathname}?valorar=1`}
        Icono={IconStar}
        onClick={abrir}
        className="w-full sm:w-auto sm:min-w-48"
      >
        Valorar
      </BotonConCuenta>

      {usuario && parametros.has('valorar') && (
        <FormularioDeOpinion
          titulo={`¿Cómo te fue en ${nombre}?`}
          pregunta="Tu comentario"
          ayuda="Cuenta qué pediste y cómo te atendieron."
          area="marca"
          accion={dejarResena}
          pedido={{ restaurante_id: id }}
          alCerrar={cerrar}
          alTerminar={() => {
            setPublicada(true)
            cerrar()
          }}
        >
          {mi_ultima_visita ? (
            <p className="text-left text-sm">
              Tu reseña saldrá con el sello <VisitaVerificada />
            </p>
          ) : (
            <p className="text-left text-sm text-tinta-suave">
              ¿Estás en el local?{' '}
              <Link
                to={`/restaurantes/${id}/como-llegar`}
                replace
                className="font-medium text-marca underline underline-offset-4"
              >
                Confirma tu visita primero
              </Link>{' '}
              y tu reseña saldrá con el sello «Visita verificada».
            </p>
          )}
        </FormularioDeOpinion>
      )}
    </>
  )
}
