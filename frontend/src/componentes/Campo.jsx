import { useId } from 'react'
import { AREAS } from '../lib/areas.js'
import { useErrorVigente } from '../lib/useErrorVigente.js'

const CAJA =
  'w-full rounded-campo border border-borde-campo bg-white px-4 aria-invalid:border-error placeholder:text-tinta-suave disabled:bg-superficie disabled:text-tinta-suave'

export function MensajeDeError({ id, children }) {
  if (!children) return null
  return (
    <p id={id} className="mt-1 text-sm text-error">
      {children}
    </p>
  )
}

/** Etiqueta, campo, ayuda y error, unidos para los lectores de pantalla. */
function Marco({ etiqueta, ayuda, error: recibido, valor, className = '', children }) {
  const id = useId()
  const error = useErrorVigente(recibido, valor)
  const idAyuda = `${id}-ayuda`
  const idError = `${id}-error`
  const descrito = [ayuda && idAyuda, error && idError].filter(Boolean).join(' ')
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block font-medium">
        {etiqueta}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': descrito || undefined,
      })}
      {ayuda && (
        <p id={idAyuda} className="mt-1 text-sm text-tinta-suave">
          {ayuda}
        </p>
      )}
      <MensajeDeError id={idError}>{error}</MensajeDeError>
    </div>
  )
}

/** Campo de una línea. «alCambiar» recibe el texto, no el evento. */
export function Campo({ etiqueta, ayuda, error, className, valor, alCambiar, ...resto }) {
  return (
    <Marco {...{ etiqueta, ayuda, error, valor, className }}>
      {(accesible) => (
        <input
          type="text"
          autoComplete="off"
          value={valor}
          onChange={(evento) => alCambiar(evento.target.value)}
          className={`h-12 ${CAJA}`}
          {...resto}
          {...accesible}
        />
      )}
    </Marco>
  )
}

export function AreaDeTexto({ etiqueta, ayuda, error, className, valor, alCambiar, ...resto }) {
  return (
    <Marco {...{ etiqueta, ayuda, error, valor, className }}>
      {(accesible) => (
        <textarea
          rows={4}
          value={valor}
          onChange={(evento) => alCambiar(evento.target.value)}
          className={`block py-3 ${CAJA}`}
          {...resto}
          {...accesible}
        />
      )}
    </Marco>
  )
}

/** Lista desplegable. Las opciones son [{ valor, nombre }]. */
export function Lista({
  etiqueta,
  ayuda,
  error,
  className,
  valor,
  alCambiar,
  opciones,
  ...resto
}) {
  return (
    <Marco {...{ etiqueta, ayuda, error, valor, className }}>
      {(accesible) => (
        <select
          value={valor}
          onChange={(evento) => alCambiar(evento.target.value)}
          className={`h-12 ${CAJA}`}
          {...resto}
          {...accesible}
        >
          {opciones.map((opcion) => (
            <option key={opcion.valor} value={opcion.valor}>
              {opcion.nombre}
            </option>
          ))}
        </select>
      )}
    </Marco>
  )
}

/** Casilla de sí o no. */
export function Casilla({ etiqueta, marcada, alCambiar, area = 'gestion' }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        checked={marcada}
        onChange={(evento) => alCambiar(evento.target.checked)}
        className={`size-5 shrink-0 ${AREAS[area].acento}`}
      />
      {etiqueta}
    </label>
  )
}

/** Opciones en forma de píldora. Con «varias» se puede marcar más de una. */
export function Pildoras({
  titulo,
  tituloOculto = false,
  opciones,
  elegidas,
  alCambiar,
  varias = false,
  area = 'marca',
  error: recibido,
}) {
  const id = useId()
  const error = useErrorVigente(recibido, elegidas)
  const alternar = (valor) => {
    if (!varias) return alCambiar([valor])
    return alCambiar(
      elegidas.includes(valor)
        ? elegidas.filter((elegida) => elegida !== valor)
        : [...elegidas, valor],
    )
  }
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className={tituloOculto ? 'sr-only' : 'mb-2 font-medium'}>{titulo}</legend>
      <div className="flex flex-wrap gap-2">
        {opciones.map(({ valor, nombre }) => (
          <label
            key={valor}
            className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border border-borde-campo bg-white px-4 text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-cuenta ${AREAS[area].marcada}`}
          >
            <input
              type={varias ? 'checkbox' : 'radio'}
              name={id}
              checked={elegidas.includes(valor)}
              onChange={() => alternar(valor)}
              aria-invalid={error ? true : undefined}
              className="sr-only"
            />
            {nombre}
          </label>
        ))}
      </div>
      <MensajeDeError id={`${id}-error`}>{error}</MensajeDeError>
    </fieldset>
  )
}
