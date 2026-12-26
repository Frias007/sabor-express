import {
  IconMessageCircle,
  IconRosetteDiscountCheckFilled,
  IconStar,
  IconStarFilled,
} from '@tabler/icons-react'
import { useMemo } from 'react'
import { useOutletContext } from 'react-router'
import { Cargando } from '../../componentes/Datos.jsx'
import { obtenerResenas } from '../../lib/api.js'
import { contar, enEstrellas, enFecha } from '../../lib/formatos.js'
import { useConsulta } from '../../lib/useConsulta.js'

const DE_UNA_A_CINCO = [1, 2, 3, 4, 5]

function Estrellas({ cantidad }) {
  return (
    <span role="img" aria-label={contar(cantidad, 'estrella')} className="inline-flex text-marca">
      {DE_UNA_A_CINCO.map((estrella) =>
        estrella <= cantidad ? (
          <IconStarFilled key={estrella} size={18} aria-hidden />
        ) : (
          <IconStar key={estrella} size={18} aria-hidden />
        ),
      )}
    </span>
  )
}

/** Nota ponderada y cuántas personas dieron cada cantidad de estrellas. */
function Resumen({ valoracion, total, conteo }) {
  return (
    <div className="grid grid-cols-[auto_1fr] items-center gap-6 rounded-tarjeta bg-marca-suave p-5">
      <div className="text-center">
        <p className="text-3xl font-bold">{enEstrellas(valoracion)}</p>
        <p className="text-sm">{contar(total, 'reseña')}</p>
      </div>
      <ul className="grid gap-1">
        {DE_UNA_A_CINCO.toReversed().map((estrellas) => (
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

function Resena({ resena, local }) {
  const { autor, estrellas, comentario, fecha, visita_verificada, respuesta } = resena
  return (
    <article className="py-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="font-semibold">{autor}</h3>
        {visita_verificada && (
          <span className="inline-flex items-center gap-1 rounded-full bg-recetas-suave py-1 pr-2.5 pl-1.5 text-xs font-medium">
            <IconRosetteDiscountCheckFilled size={16} className="text-recetas" aria-hidden />
            Visita verificada
          </span>
        )}
      </div>
      <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-tinta-suave">
        <Estrellas cantidad={estrellas} />
        {enFecha(fecha)}
      </p>
      <p className="mt-2">{comentario}</p>
      {respuesta && (
        <div className="mt-3 rounded-campo bg-superficie p-4">
          <p className="text-sm font-semibold">Respuesta de {local}</p>
          <p className="mt-1">{respuesta.texto}</p>
        </div>
      )}
    </article>
  )
}

/** Valoración del restaurante y sus reseñas (RF-07). */
export default function Resenas() {
  const { id, nombre, valoracion, total_resenas, conteo_estrellas } = useOutletContext()
  const { datos: resenas, cargando } = useConsulta(
    obtenerResenas,
    useMemo(() => ({ id }), [id]),
  )

  if (total_resenas === 0) {
    return (
      <section className="rounded-tarjeta bg-superficie px-5 py-10 text-center">
        <IconMessageCircle size={36} className="mx-auto text-marca" aria-hidden />
        <h2 className="mt-3 text-xl font-semibold">Aún no hay reseñas</h2>
        <p className="mx-auto mt-2 max-w-md text-tinta-suave">
          Nadie ha opinado todavía sobre {nombre}. Cuando alguien cuente cómo le fue, lo verás aquí.
        </p>
      </section>
    )
  }

  return (
    <section className="grid items-start gap-6 lg:grid-cols-[24rem_1fr] lg:gap-10">
      <div>
        <h2 className="mb-3 text-xl font-semibold">Lo que dice la gente</h2>
        <Resumen valoracion={valoracion} total={total_resenas} conteo={conteo_estrellas} />
        <p className="mt-3 text-sm text-tinta-suave">
          La nota toma en cuenta cuántas personas opinaron. Con pocas reseñas se queda cerca de 4, y
          se va ajustando a medida que opina más gente.
        </p>
      </div>

      <div>
        <h2 className="text-xl font-semibold">Más recientes</h2>
        {cargando && <Cargando />}
        <div className="divide-y divide-borde">
          {resenas?.map((resena) => (
            <Resena key={resena.id} resena={resena} local={nombre} />
          ))}
        </div>
        {resenas && total_resenas > resenas.length && (
          <p className="border-t border-borde pt-4 text-sm text-tinta-suave">
            En el prototipo ves {resenas.length} de las {total_resenas} reseñas.
          </p>
        )}
      </div>
    </section>
  )
}
