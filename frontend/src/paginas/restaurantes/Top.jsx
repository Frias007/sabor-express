import { useMemo } from 'react'
import AvisoUbicacion from '../../componentes/AvisoUbicacion.jsx'
import { Esperando } from '../../componentes/Datos.jsx'
import TarjetaRestaurante from '../../componentes/TarjetaRestaurante.jsx'
import Volver from '../../componentes/Volver.jsx'
import { obtenerTop } from '../../lib/api.js'
import { useUbicacion } from '../../lib/ubicacion.js'
import { useConsulta } from '../../lib/useConsulta.js'

/** Top de lugares mejor valorados (RF-04). */
export default function Top() {
  const { punto } = useUbicacion()
  const consulta = useConsulta(
    obtenerTop,
    useMemo(() => ({ punto, cantidad: 5 }), [punto]),
  )

  return (
    <>
      <title>Top de lugares · Sabor Express</title>
      <Volver destino="/" />
      <h1 className="mt-1 text-2xl font-semibold">Top de lugares</h1>
      <p className="mt-1 mb-4 max-w-2xl text-tinta-suave">
        Los mejor valorados por la gente. Cuentan la nota y cuántas personas opinaron: una sola
        opinión excelente no le gana a cien muy buenas.
      </p>
      <AvisoUbicacion />
      <h2 className="sr-only">Lista del Top</h2>
      <Esperando consulta={consulta} />
      <ol className="mt-4 grid gap-3 lg:grid-cols-2">
        {consulta.datos?.map((restaurante, posicion) => (
          <li key={restaurante.id}>
            <TarjetaRestaurante restaurante={restaurante} puesto={posicion + 1} />
          </li>
        ))}
      </ol>
    </>
  )
}
