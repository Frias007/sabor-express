import { useOutletContext } from 'react-router'
import { obtenerTasa } from '../../lib/api.js'
import { enBolivares, enDolares, enFecha } from '../../lib/formatos.js'
import { useConsulta } from '../../lib/useConsulta.js'

/** Menú con precios en dólares y en bolívares, según la tasa del día (RF-06). */
export default function Menu() {
  const { productos } = useOutletContext()
  const { datos: tasa } = useConsulta(obtenerTasa)

  return (
    <section className="max-w-3xl">
      <h2 className="text-xl font-semibold">Menú y precios</h2>
      {tasa && (
        <p className="mt-2 rounded-campo bg-destaque px-4 py-3 text-sm">
          {tasa.es_ejemplo ? 'Tasa de ejemplo' : 'Tasa'} del {enFecha(tasa.fecha)}:{' '}
          {enBolivares(tasa.valor_bs)} por dólar.
        </p>
      )}
      {productos.length === 0 && (
        <p className="mt-4 text-tinta-suave">El local todavía no publica su menú.</p>
      )}
      <ul className="mt-2 divide-y divide-borde">
        {productos.map(({ id, nombre, precio_usd, precio_bs, disponible }) => (
          <li
            key={id}
            className={`flex items-start justify-between gap-4 py-4 ${disponible ? '' : 'text-tinta-suave'}`}
          >
            <span>
              {nombre}
              {!disponible && <span className="block text-sm">No disponible por ahora</span>}
            </span>
            <span className="shrink-0 text-right">
              <strong className="block font-semibold">{enDolares(precio_usd)}</strong>
              {/* Sin una tasa registrada, Django no puede calcular los bolívares. */}
              {precio_bs && (
                <span className="text-sm text-tinta-suave">{enBolivares(precio_bs)}</span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
