import { IconSoup, IconUser } from '@tabler/icons-react'
import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router'
import Acceso from '../componentes/Acceso.jsx'
import Buscador from '../componentes/Buscador.jsx'
import { Cargando } from '../componentes/Datos.jsx'
import TarjetaRestaurante from '../componentes/TarjetaRestaurante.jsx'
import { obtenerCategorias, obtenerRegion, obtenerTop } from '../lib/api.js'
import { espacioDe, useSesion } from '../lib/sesion.js'
import { useUbicacion } from '../lib/ubicacion.js'
import { useConsulta } from '../lib/useConsulta.js'

// Sin cuenta no sabemos de dónde es la persona: la saludamos como en Barinas,
// donde comienza Sabor Express.
const REGION_DEL_VISITANTE = { estado: 'Barinas' }

const TEXTO_POR_ROL = {
  USUARIO: 'Tus favoritos, tus recetas y tus datos.',
  DUEÑO: 'Actualiza tu local y responde a tus clientes.',
  ADMINISTRADOR: 'Revisa locales, reportes y la tasa del día.',
}

/** Inicio: saludo regional (RF-25) y acceso a cada sección (Figura 20). */
export default function Inicio() {
  const navegar = useNavigate()
  const { punto } = useUbicacion()
  const { usuario, cargando: cargandoSesion } = useSesion()
  const { datos: regionDelVisitante } = useConsulta(obtenerRegion, REGION_DEL_VISITANTE)
  const region = usuario?.region ?? regionDelVisitante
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
        <h1 className="min-h-9 text-3xl font-bold">{!cargandoSesion && region?.saludo}</h1>
        <p className="mt-1 mb-5">¿Qué se te antoja hoy en Barinas?</p>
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
          area="recetas"
          Icono={IconSoup}
          titulo="¿Hoy cocinas tú?"
          texto="Consigue recetas con lo que tienes en casa."
        />
        {usuario ? (
          <Acceso
            a={espacioDe(usuario)}
            area={usuario.rol === 'USUARIO' ? 'cuenta' : 'gestion'}
            Icono={IconUser}
            titulo={`Hola, ${usuario.nombre}`}
            texto={TEXTO_POR_ROL[usuario.rol]}
          />
        ) : (
          <Acceso
            a="/cuenta/entrar"
            area="cuenta"
            Icono={IconUser}
            titulo="Entra a tu cuenta"
            texto="Opina, guarda favoritos y comparte recetas."
          />
        )}
      </section>
    </>
  )
}
