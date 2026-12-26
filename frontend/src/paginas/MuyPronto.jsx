import { IconSoup, IconUser } from '@tabler/icons-react'
import { Link } from 'react-router'

const SECCIONES = {
  recetas: {
    titulo: 'Recetas',
    texto: 'Aquí vas a buscar recetas con lo que tienes en casa.',
    Icono: IconSoup,
    fondo: 'bg-recetas-suave',
    icono: 'bg-recetas',
  },
  cuenta: {
    titulo: 'Mi cuenta',
    texto: 'Aquí vas a entrar para opinar, guardar favoritos y compartir recetas.',
    Icono: IconUser,
    fondo: 'bg-cuenta-suave',
    icono: 'bg-cuenta',
  },
}

/** Ocupa el lugar de las secciones que llegan en el siguiente hilo. */
export default function MuyPronto({ seccion }) {
  const { titulo, texto, Icono, fondo, icono } = SECCIONES[seccion]
  return (
    <section className={`rounded-hoja px-5 py-12 text-center ${fondo}`}>
      <title>{`${titulo} · Sabor Express`}</title>
      <span
        className={`mx-auto mb-4 grid size-16 place-items-center rounded-tarjeta text-white ${icono}`}
      >
        <Icono size={34} aria-hidden />
      </span>
      <h1 className="text-2xl font-semibold">{titulo}</h1>
      <p className="mx-auto mt-2 max-w-md">{texto} Estamos preparando esta parte.</p>
      <Link
        to="/restaurantes"
        className="mt-6 inline-flex min-h-11 items-center rounded-campo border border-borde-campo bg-white px-4 font-medium"
      >
        Mientras tanto, busca dónde comer
      </Link>
    </section>
  )
}
