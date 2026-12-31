import { IconMessageCircle } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router'
import BotonConCuenta from '../../componentes/BotonConCuenta.jsx'
import { Esperando } from '../../componentes/Datos.jsx'
import Resena from '../../componentes/Resena.jsx'
import { obtenerResenas } from '../../lib/api.js'
import { contar, enEstrellas } from '../../lib/formatos.js'
import { useConsulta } from '../../lib/useConsulta.js'
import Reportar from './Reportar.jsx'
import Valorar from './Valorar.jsx'

const DE_CINCO_A_UNA = [5, 4, 3, 2, 1]

/** Nota ponderada y cuántas personas dieron cada cantidad de estrellas. */
function Resumen({ valoracion, total, conteo }) {
  return (
    <div className="grid grid-cols-[auto_1fr] items-center gap-6 rounded-tarjeta bg-marca-suave p-5">
      <div className="text-center">
        <p className="text-3xl font-bold">{enEstrellas(valoracion)}</p>
        <p className="text-sm">{contar(total, 'reseña')}</p>
      </div>
      <ul className="grid gap-1">
        {DE_CINCO_A_UNA.map((estrellas) => (
          <li key={estrellas} className="grid grid-cols-[1rem_1fr_2rem] items-center gap-2 text-sm">
            <span>
              {estrellas}
              <span className="sr-only"> estrellas</span>
            </span>
            <span className="h-2 overflow-hidden rounded-full bg-white">
              <span
                className="block h-full rounded-full bg-marca"
                style={{ width: `${(conteo[estrellas] / Math.max(total, 1)) * 100}%` }}
              />
            </span>
            <span className="text-right">{conteo[estrellas]}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Un botón pequeño para avisar que una reseña es falsa u ofensiva (RF-13). */
function BotonReportar({ resena, recienReportada, reportar }) {
  if (resena.es_mia) return <p className="mt-2 text-sm text-tinta-suave">Esta es tu reseña.</p>
  if (resena.ya_la_reporte || recienReportada) {
    return <p className="mt-2 text-sm text-tinta-suave">La reportaste. La estamos revisando.</p>
  }
  return (
    <BotonConCuenta
      motivo="Para reportar una reseña necesitas una cuenta."
      variante="texto"
      onClick={() => reportar(resena)}
      aria-label={`Reportar la reseña de ${resena.autor}`}
      className="-ml-2 text-sm"
    >
      Reportar
    </BotonConCuenta>
  )
}

/** Valoración del restaurante, sus reseñas y el botón para opinar (RF-07, RF-12 y RF-13). */
export default function Resenas() {
  const restaurante = useOutletContext()
  const { id, nombre, valoracion, total_resenas, conteo_estrellas } = restaurante
  const [porReportar, setPorReportar] = useState(null)
  const [reportadas, setReportadas] = useState([])
  const consulta = useConsulta(
    obtenerResenas,
    useMemo(() => ({ id }), [id]),
  )

  if (total_resenas === 0) {
    return (
      <section className="rounded-tarjeta bg-superficie px-5 py-10 text-center">
        <IconMessageCircle size={36} className="mx-auto text-marca" aria-hidden />
        <h2 className="mt-3 text-xl font-semibold">Aún no hay reseñas</h2>
        <p className="mx-auto mt-2 mb-6 max-w-md text-tinta-suave">
          Nadie ha opinado todavía sobre {nombre}. Si ya fuiste, cuenta cómo te fue.
        </p>
        <Valorar restaurante={restaurante} />
      </section>
    )
  }

  return (
    <section className="grid items-start gap-6 lg:grid-cols-[24rem_1fr] lg:gap-10">
      <div>
        <h2 className="mb-3 text-xl font-semibold">Lo que dice la gente</h2>
        <Resumen valoracion={valoracion} total={total_resenas} conteo={conteo_estrellas} />
        <div className="mt-4">
          <Valorar restaurante={restaurante} />
        </div>
        <p className="mt-3 text-sm text-tinta-suave">
          La nota toma en cuenta cuántas personas opinaron. Con pocas reseñas se queda cerca de 4, y
          se va ajustando a medida que opina más gente.
        </p>
      </div>

      <div>
        <h2 className="text-xl font-semibold">Más recientes</h2>
        <Esperando consulta={consulta} />
        <div className="divide-y divide-borde">
          {consulta.datos?.map((resena) => (
            <Resena key={resena.id} resena={resena} local={nombre}>
              <BotonReportar
                resena={resena}
                recienReportada={reportadas.includes(resena.id)}
                reportar={setPorReportar}
              />
            </Resena>
          ))}
        </div>
      </div>

      {porReportar && (
        <Reportar
          resena={porReportar}
          alCerrar={() => setPorReportar(null)}
          alTerminar={() => setReportadas([...reportadas, porReportar.id])}
        />
      )}
    </section>
  )
}
