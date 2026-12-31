import { Link } from 'react-router'
import { enDolares } from '../lib/formatos.js'
import BotonIr from './BotonIr.jsx'
import {
  Distancia,
  EstadoDelLocal,
  Etiqueta,
  EtiquetaEjemplo,
  Valoracion,
} from './Datos.jsx'
import Foto from './Foto.jsx'

// En la tarjeta caben tres tipos de comida; el perfil los muestra todos. El que la persona
// eligió va de primero, para que se vea por qué sale el local.
const nombres = (categorias, elegido) =>
  categorias
    .toSorted((a, b) => (b.id === elegido) - (a.id === elegido))
    .slice(0, 3)
    .map(({ nombre }) => nombre)
    .join(' · ')

/**
 * Tarjeta de un restaurante, en lista o en cuadrícula (RF-04).
 *
 * Toda la tarjeta lleva al perfil: el enlace del nombre se estira para cubrirla
 * (after:inset-0). El botón «Ir» queda por encima y conserva su propio toque.
 */
export default function TarjetaRestaurante({ restaurante, puesto, tipo, enCuadricula = false }) {
  const { id, nombre, categorias, fotos, horario_ahora, distancia_km } = restaurante
  const { ofrece_delivery, precio_promedio, plato_encontrado, es_ejemplo } = restaurante

  const foto = (
    <div className={`relative shrink-0 ${enCuadricula ? '' : 'w-28 self-stretch sm:w-40'}`}>
      <Foto
        url={fotos[0]?.url}
        alt=""
        loading="lazy"
        className={`w-full object-cover ${enCuadricula ? 'aspect-[4/3]' : 'absolute inset-0 h-full'}`}
      />
      {puesto && (
        <span className="absolute top-2 left-2 grid size-8 place-items-center rounded-full border-2 border-white bg-destaque text-sm font-bold shadow-tarjeta">
          <span className="sr-only">Puesto </span>
          {puesto}
        </span>
      )}
      {es_ejemplo && <EtiquetaEjemplo className="absolute bottom-2 left-2" />}
    </div>
  )

  const titulo = (
    <h3 className="leading-snug font-semibold">
      <Link to={`/restaurantes/${id}`} className="after:absolute after:inset-0">
        {nombre}
      </Link>
    </h3>
  )

  const marco =
    'relative overflow-hidden rounded-tarjeta border border-borde bg-white shadow-tarjeta hover:border-marca'

  if (enCuadricula) {
    return (
      <article className={`${marco} flex h-full flex-col`}>
        {foto}
        <div className="flex grow flex-col gap-1 p-3 text-sm">
          <div className="text-base">{titulo}</div>
          <p className="text-tinta-suave">{nombres(categorias, tipo)}</p>
          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
            <Valoracion restaurante={restaurante} corta />
            <Distancia km={distancia_km} corta />
          </div>
          <EstadoDelLocal horario={horario_ahora} corto />
        </div>
      </article>
    )
  }

  return (
    <article className={`${marco} flex h-full`}>
      {foto}
      <div className="flex min-w-0 grow flex-col gap-1.5 p-3 text-sm sm:p-4">
        <div className="text-base">{titulo}</div>
        <p className="text-tinta-suave">
          {nombres(categorias, tipo)}
          {precio_promedio !== null && ` · ${enDolares(precio_promedio.toFixed(2))} en promedio`}
        </p>
        <Valoracion restaurante={restaurante} />
        <EstadoDelLocal horario={horario_ahora} />
        {plato_encontrado && (
          <p className="line-clamp-3">
            Tiene <strong className="font-semibold">{plato_encontrado.nombre}</strong> a{' '}
            {enDolares(plato_encontrado.precio_usd)}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Distancia km={distancia_km} corta />
            {ofrece_delivery && <Etiqueta>Delivery</Etiqueta>}
          </div>
          <BotonIr restaurante={restaurante} className="relative z-10" />
        </div>
      </div>
    </article>
  )
}
