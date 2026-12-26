import { useMemo } from 'react'
import { NavLink, Outlet, useMatch, useParams } from 'react-router'
import BotonIr from '../../componentes/BotonIr.jsx'
import {
  Cargando,
  Distancia,
  EstadoDelLocal,
  Etiqueta,
  EtiquetaEjemplo,
  Valoracion,
} from '../../componentes/Datos.jsx'
import Volver from '../../componentes/Volver.jsx'
import { obtenerRestaurante } from '../../lib/api.js'
import { useUbicacion } from '../../lib/ubicacion.js'
import { useConsulta } from '../../lib/useConsulta.js'
import NoEncontrada from '../NoEncontrada.jsx'

const PANTALLAS = [
  { ruta: '.', nombre: 'Perfil' },
  { ruta: 'menu', nombre: 'Menú' },
  { ruta: 'resenas', nombre: 'Reseñas' },
  { ruta: 'como-llegar', nombre: 'Cómo llegar' },
]

/**
 * Encabezado que comparten las cuatro pantallas de un restaurante. Debajo se
 * muestra la que indique la dirección: perfil, menú, reseñas o cómo llegar.
 */
export default function Restaurante() {
  const id = Number(useParams().id)
  const { punto } = useUbicacion()
  const { datos: restaurante, cargando } = useConsulta(
    obtenerRestaurante,
    useMemo(() => ({ id, punto }), [id, punto]),
  )
  const enComoLlegar = useMatch('/restaurantes/:id/como-llegar')

  if (cargando) return <Cargando />
  if (!restaurante) {
    return (
      <NoEncontrada
        titulo="No conseguimos este local"
        texto="Puede que ya no esté en Sabor Express."
      />
    )
  }

  const { nombre, categorias, horario_ahora, distancia_km, ofrece_delivery, es_ejemplo } =
    restaurante

  return (
    <article>
      <title>{`${nombre} · Sabor Express`}</title>
      <Volver destino="/restaurantes" />

      <header className="mt-1 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <div className="grid gap-2">
          <h1 className="text-2xl font-semibold">{nombre}</h1>
          <div className="flex flex-wrap gap-2">
            {categorias.map((categoria) => (
              <Etiqueta key={categoria.id}>{categoria.nombre}</Etiqueta>
            ))}
            {ofrece_delivery && <Etiqueta>Delivery</Etiqueta>}
            {es_ejemplo && <EtiquetaEjemplo />}
          </div>
          <Valoracion restaurante={restaurante} />
          <EstadoDelLocal horario={horario_ahora} />
        </div>
        <div className="flex items-center justify-between gap-4 rounded-tarjeta bg-superficie p-3 pl-4">
          <Distancia km={distancia_km} />
          {!enComoLlegar && <BotonIr restaurante={restaurante} className="min-w-24" />}
        </div>
      </header>

      <nav
        aria-label={`Información de ${nombre}`}
        className="sticky top-0 z-20 -mx-4 mt-4 mb-5 border-b border-borde bg-white px-2 md:top-16"
      >
        <ul className="grid grid-cols-4 sm:flex">
          {PANTALLAS.map(({ ruta, nombre: pantalla }) => (
            <li key={ruta}>
              <NavLink
                to={ruta}
                end
                // Así «Volver» regresa a la lista, no a la pestaña anterior.
                replace
                className={({ isActive }) =>
                  `flex min-h-12 items-center justify-center border-b-2 px-1 text-center text-sm whitespace-nowrap sm:px-5 sm:text-base ${
                    isActive
                      ? 'border-marca font-semibold text-marca'
                      : 'border-transparent font-medium text-tinta-suave hover:text-tinta'
                  }`
                }
              >
                {pantalla}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <Outlet context={restaurante} />
    </article>
  )
}
