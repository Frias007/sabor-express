import { IconFlag } from '@tabler/icons-react'
import { useState } from 'react'
import Aviso from '../../componentes/Aviso.jsx'
import Boton from '../../componentes/Boton.jsx'
import Confirmar from '../../componentes/Confirmar.jsx'
import { Esperando } from '../../componentes/Datos.jsx'
import Resena from '../../componentes/Resena.jsx'
import { cambiarEstadoDeLaResena, obtenerResenasReportadas } from '../../lib/api.js'
import { enFecha } from '../../lib/formatos.js'
import { useConsulta } from '../../lib/useConsulta.js'
import { useEnvio } from '../../lib/useEnvio.js'
import EstadoDelRegistro from './EstadoDelRegistro.jsx'

/** Revisar los reportes y ocultar reseñas falsas u ofensivas (RF-23, Figura 16). */
export default function ModerarResenas() {
  const consulta = useConsulta(obtenerResenasReportadas)
  const [porOcultar, setPorOcultar] = useState(null)
  const cambio = useEnvio(cambiarEstadoDeLaResena)

  const { datos: resenas } = consulta
  if (!resenas) return <Esperando consulta={consulta} />

  return (
    <section>
      <h2 className="text-xl font-semibold">Reseñas reportadas</h2>
      <p className="mt-1 mb-4 max-w-2xl text-tinta-suave">
        Oculta solo las falsas u ofensivas. Una mala opinión también es una opinión.
      </p>
      {cambio.error && (
        <Aviso tipo="error" className="mb-3">
          {cambio.error}
        </Aviso>
      )}
      {resenas.length === 0 && (
        <p className="rounded-tarjeta bg-superficie px-5 py-6 text-center text-tinta-suave">
          Estás al día. No hay reportes por revisar.
        </p>
      )}
      <ul className="grid items-start gap-3 lg:grid-cols-2">
        {resenas.map((resena) => (
          <li
            key={resena.id}
            className="rounded-tarjeta border border-borde px-4 pt-4 pb-4 shadow-tarjeta"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="font-medium">Sobre {resena.local}</p>
              <EstadoDelRegistro estado={resena.estado} />
            </div>
            <Resena resena={resena} local={resena.local} />
            <ul className="grid gap-2 rounded-campo bg-gestion-suave p-4 text-sm">
              {resena.reportes.map((reporte) => (
                <li key={reporte.id} className="flex items-start gap-2">
                  <IconFlag size={18} className="mt-px shrink-0 text-gestion" aria-hidden />
                  <span className="min-w-0 break-words">
                    <strong className="font-semibold">{reporte.motivo}</strong>
                    <span className="block text-tinta-suave">
                      Reportó {reporte.persona}, el {enFecha(reporte.fecha)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            {resena.estado === 'REPORTADA' ? (
              <Boton
                area="gestion"
                disabled={cambio.enviando}
                onClick={() => cambio.enviar({ id: resena.id, estado: 'EN_REVISION' })}
                className="mt-4 w-full"
              >
                Empezar a revisar
              </Boton>
            ) : (
              <div className="mt-4 grid grid-cols-[1fr_auto] gap-3">
                <Boton
                  variante="peligro"
                  disabled={cambio.enviando}
                  onClick={() => setPorOcultar(resena)}
                >
                  Ocultar
                </Boton>
                <Boton
                  area="gestion"
                  disabled={cambio.enviando}
                  onClick={() => cambio.enviar({ id: resena.id, estado: 'PUBLICADA' })}
                >
                  Dejarla publicada
                </Boton>
              </div>
            )}
          </li>
        ))}
      </ul>

      {porOcultar && (
        <Confirmar
          titulo="¿Ocultar esta reseña?"
          texto={`Nadie volverá a verla y dejará de contar en la nota de ${porOcultar.local}. No se puede deshacer.`}
          boton="Ocultar"
          accion={cambiarEstadoDeLaResena}
          pedido={{ id: porOcultar.id, estado: 'OCULTA' }}
          alCerrar={() => setPorOcultar(null)}
        />
      )}
    </section>
  )
}
