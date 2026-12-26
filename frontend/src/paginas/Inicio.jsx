import { IconChevronRight, IconSoup, IconUser } from '@tabler/icons-react'
import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router'
import Buscador from '../componentes/Buscador.jsx'
import { Cargando } from '../componentes/Datos.jsx'
import TarjetaRestaurante from '../componentes/TarjetaRestaurante.jsx'
import { obtenerCategorias, obtenerRegion, obtenerTop } from '../lib/api.js'
import { useUbicacion } from '../lib/ubicacion.js'
import { useConsulta } from '../lib/useConsulta.js'

// Sabor Express comienza en Barinas. Cuando exista la sesión, el saludo usará la
// región que la persona tiene en su cuenta (usuario.region_id, Figura 22).
const REGION_DEL_VISITANTE = { estado: 'Barinas' }

function Acceso({ a, Icono, titulo, texto, colores }) {
  return (
    <Link
      to={a}
      className={`flex items-center gap-4 rounded-tarjeta p-4 hover:brightness-[0.98] ${colores.fondo}`}
    >
      <span
        className={`grid size-12 shrink-0 place-items-center rounded-campo text-white ${colores.icono}`}
      >
        <Icono size={26} aria-hidden />
      </span>
      <span className="grow">
        <strong className="block font-semibold">{titulo}</strong>
        <span className="text-sm text-tinta-suave">{texto}</span>
      </span>
      <IconChevronRight size={20} className="shrink-0 text-tinta-suave" aria-hidden />
    </Link>
  )
}

/** Inicio: saludo regional (RF-25) y acceso a cada sección (Figura 20). */
export default function Inicio() {
  const navegar = useNavigate()
  const { punto } = useUbicacion()
  const { datos: region } = useConsulta(obtenerRegion, REGION_DEL_VISITANTE)
  const { datos: categorias = [] } = useConsulta(obtenerCategorias)
  const { datos: top, cargando } = useConsulta(
    obtenerTop,
    useMemo(() => ({ punto, cantidad: 3 }), [punto]),
  )

  const buscar = (texto) =>
    navegar(texto ? `/restaurantes?${new URLSearchParams({ q: texto })}` : '/restaurantes')

  return (
    <>
      <title>Sabor Express · Dónde comer en Barinas</title>

      <section className="rounded-hoja bg-marca-suave p-5 md:p-10">
        <h1 className="min-h-9 text-3xl font-bold">{region?.saludo}</h1>
        <p className="mt-1 mb-5">¿Qué se te antoja hoy en {region?.estado}?</p>
        <div className="max-w-2xl">
          <Buscador alBuscar={buscar} />
        </div>
      </section>

      <nav aria-label="Tipos de comida" className="-mx-4 mt-4">
        <ul className="sin-barra flex gap-2 overflow-x-auto px-4 py-1">
          {categorias.map(({ id, nombre }) => (
            <li key={id} className="shrink-0">
              <Link
                to={`/restaurantes?categoria=${id}`}
                className="inline-flex min-h-11 items-center rounded-full border border-borde bg-white px-4 font-medium hover:border-marca"
              >
                {nombre}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="mt-6">
        <div className="mb-2 flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">Top de lugares</h2>
          <Link
            to="/top"
            className="inline-flex min-h-11 items-center font-medium text-marca underline-offset-4 hover:underline"
          >
            Ver el Top
          </Link>
        </div>
        {cargando && <Cargando />}
        <ol className="grid gap-3 lg:grid-cols-3">
          {top?.map((restaurante, posicion) => (
            <li key={restaurante.id}>
              <TarjetaRestaurante restaurante={restaurante} puesto={posicion + 1} />
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-8 grid gap-3 md:grid-cols-2">
        <h2 className="sr-only">Otras secciones</h2>
        <Acceso
          a="/recetas"
          Icono={IconSoup}
          titulo="¿Hoy cocinas tú?"
          texto="Consigue recetas con lo que tienes en casa."
          colores={{ fondo: 'bg-recetas-suave', icono: 'bg-recetas' }}
        />
        <Acceso
          a="/cuenta"
          Icono={IconUser}
          titulo="Entra a tu cuenta"
          texto="Opina, guarda favoritos y comparte recetas."
          colores={{ fondo: 'bg-cuenta-suave', icono: 'bg-cuenta' }}
        />
      </section>
    </>
  )
}
