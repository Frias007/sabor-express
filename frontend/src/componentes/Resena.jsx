import { IconRosetteDiscountCheckFilled } from '@tabler/icons-react'
import { enFecha } from '../lib/formatos.js'
import { Estrellas } from './Estrellas.jsx'

export function VisitaVerificada() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-recetas-suave py-1 pr-2.5 pl-1.5 text-xs font-medium">
      <IconRosetteDiscountCheckFilled size={16} className="text-recetas" aria-hidden />
      Visita verificada
    </span>
  )
}

/** Una reseña con la respuesta del local. Debajo van los botones que traiga «children». */
export default function Resena({ resena, local, children }) {
  const { autor, estrellas, comentario, fecha, visita_verificada, respuesta } = resena
  return (
    <article className="py-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="font-semibold">{autor}</h3>
        {visita_verificada && <VisitaVerificada />}
      </div>
      <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-tinta-suave">
        <Estrellas cantidad={estrellas} />
        {enFecha(fecha)}
      </p>
      <p className="mt-2 break-words whitespace-pre-line">{comentario}</p>
      {respuesta && (
        <div className="mt-3 rounded-campo bg-superficie p-4">
          <p className="text-sm font-semibold">Respuesta de {local}</p>
          <p className="mt-1 break-words whitespace-pre-line">{respuesta.texto}</p>
        </div>
      )}
      {children}
    </article>
  )
}
