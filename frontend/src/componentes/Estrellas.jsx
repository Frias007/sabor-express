import { IconStar, IconStarFilled } from '@tabler/icons-react'
import { useId, useState } from 'react'
import { contar } from '../lib/formatos.js'
import { useErrorVigente } from '../lib/useErrorVigente.js'
import { MensajeDeError } from './Campo.jsx'

const DE_UNA_A_CINCO = [1, 2, 3, 4, 5]
const PALABRAS = ['', 'Muy mal', 'Regular', 'Bien', 'Muy bien', '¡Excelente!']

/** Estrellas que ya puso alguien. */
export function Estrellas({ cantidad }) {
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

/** Estrellas para calificar. Por dentro son botones de radio: también sirve el teclado. */
export function ElegirEstrellas({ valor, alCambiar, error: recibido }) {
  const id = useId()
  const error = useErrorVigente(recibido, valor)
  const [encima, setEncima] = useState(0)
  const pintadas = encima || valor
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-1 font-medium">Tu calificación</legend>
      <div className="flex flex-wrap items-center gap-x-3">
        <div className="-ml-1.5 flex" onMouseLeave={() => setEncima(0)}>
          {DE_UNA_A_CINCO.map((estrella) => {
            const Icono = estrella <= pintadas ? IconStarFilled : IconStar
            return (
              <label
                key={estrella}
                onMouseEnter={() => setEncima(estrella)}
                className="grid size-12 cursor-pointer place-items-center rounded-campo text-marca has-focus-visible:outline-2 has-focus-visible:outline-cuenta"
              >
                <input
                  type="radio"
                  name={id}
                  checked={valor === estrella}
                  onChange={() => alCambiar(estrella)}
                  aria-label={`${contar(estrella, 'estrella')}: ${PALABRAS[estrella]}`}
                  aria-invalid={error ? true : undefined}
                  className="sr-only"
                />
                <Icono size={34} aria-hidden />
              </label>
            )
          })}
        </div>
        <span aria-hidden className="text-sm font-medium text-tinta-suave">
          {PALABRAS[pintadas]}
        </span>
      </div>
      <MensajeDeError id={`${id}-error`}>{error}</MensajeDeError>
    </fieldset>
  )
}
