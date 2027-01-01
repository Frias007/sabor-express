import {
  IconHome,
  IconMapPinFilled,
  IconSoup,
  IconToolsKitchen2,
  IconUser,
} from '@tabler/icons-react'
import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router'
import AvisoDelServidor from './AvisoDelServidor.jsx'
import { useAltoEnCss } from '../lib/useAltoEnCss.js'
import AvisoDeActualizada from './AvisoDeActualizada.jsx'
import AvisoDeVersion from './AvisoDeVersion.jsx'

// Cada sección con el color de su área (docs/diseno/tokens.md).
const SECCIONES = [
  { ruta: '/', nombre: 'Inicio', Icono: IconHome, activa: 'text-tinta', linea: 'bg-tinta' },
  {
    ruta: '/restaurantes',
    nombre: 'Restaurantes',
    Icono: IconToolsKitchen2,
    activa: 'text-marca',
    linea: 'bg-marca',
  },
  {
    ruta: '/recetas',
    nombre: 'Recetas',
    Icono: IconSoup,
    activa: 'text-recetas',
    linea: 'bg-recetas',
  },
  {
    ruta: '/cuenta',
    nombre: 'Mi cuenta',
    Icono: IconUser,
    activa: 'text-cuenta',
    linea: 'bg-cuenta',
  },
]

/** Al entrar a una pantalla nueva se empieza desde arriba; al volver, no. */
function useSubirAlNavegar() {
  const { pathname } = useLocation()
  const tipo = useNavigationType()
  const anterior = useRef(pathname)
  useEffect(() => {
    // Si solo cambió lo que va después del «?», sigue siendo la misma pantalla.
    if (anterior.current === pathname) return
    anterior.current = pathname
    if (tipo !== 'POP') window.scrollTo(0, 0)
  }, [pathname, tipo])
}

function Navegacion({ className, claseEnlace }) {
  const { pathname } = useLocation()
  return (
    <nav aria-label="Secciones" className={className}>
      {SECCIONES.map(({ ruta, nombre, Icono, activa, linea }) => {
        // El Top es de Restaurantes, y a los paneles se llega por la cuenta (Figura 20).
        const forzada =
          (ruta === '/restaurantes' && pathname === '/top') ||
          (ruta === '/cuenta' && pathname.startsWith('/gestion'))
        return (
          <NavLink
            key={ruta}
            to={ruta}
            end={ruta === '/'}
            className={({ isActive }) =>
              `relative ${claseEnlace} ${isActive || forzada ? `font-semibold ${activa}` : 'text-tinta-suave'}`
            }
          >
            {({ isActive }) => (
              <>
                <Icono size={24} aria-hidden />
                {nombre}
                {(isActive || forzada) && (
                  <span
                    aria-hidden
                    className={`absolute inset-x-3 h-0.5 rounded-full max-md:top-0 md:bottom-0 ${linea}`}
                  />
                )}
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}

/** Lo que rodea a todas las pantallas: marca, navegación y pie. */
export default function Marco() {
  useSubirAlNavegar()
  const avisos = useAltoEnCss('--alto-avisos')

  return (
    <div className="flex overflow-x-clip min-h-dvh flex-col pt-(--orilla-arriba) max-md:pb-[calc(4rem+var(--orilla-abajo))]">
      <a
        href="#contenido"
        className="absolute top-0 z-50 -translate-y-full rounded-campo bg-tinta p-3 text-white focus:translate-y-0"
      >
        Ir al contenido
      </a>
      {/* Fondo para la hora y la batería: lo que se desliza no pasa por detrás. */}
      <div aria-hidden className="fixed inset-x-0 top-0 z-40 h-(--orilla-arriba) bg-white" />

      <header className="border-b border-borde bg-white md:sticky md:top-0 md:z-30">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:h-16">
          <Link to="/" className="flex min-h-11 items-center gap-2 text-lg font-bold">
            <span className="grid size-8 place-items-center rounded-[10px] bg-marca text-white">
              <IconMapPinFilled size={20} aria-hidden />
            </span>
            Sabor Express
          </Link>
          <Navegacion
            className="hidden h-full gap-1 md:flex"
            claseEnlace="flex items-center gap-2 px-3 hover:text-tinta"
          />
        </div>
      </header>
      {/* Los avisos se quedan a la vista aunque se baje por la pantalla. */}
      <div ref={avisos} className="sticky top-(--orilla-arriba) z-40 md:top-16">
        <AvisoDeVersion />
        <AvisoDelServidor />
      </div>
      <AvisoDeActualizada />

      <main id="contenido" className="mx-auto w-full max-w-6xl grow px-4 pt-4 pb-8 md:pt-8">
        <Outlet />
      </main>

      <footer className="border-t border-borde bg-superficie">
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm text-tinta-suave">
          Esto es un prototipo. Los locales marcados «Ejemplo» y sus reseñas son inventados, igual
          que las primeras opiniones de las recetas y quienes las firman. Las fotos de los demás
          locales son provisionales. Los precios en bolívares se calculan con la tasa oficial del
          BCV, que tomamos de DolarApi, o con la que registre el equipo: cada menú dice cuál y de
          qué día. Lo que publiques con tu cuenta sí se guarda y lo puede ver cualquiera.
        </p>
      </footer>

      <Navegacion
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-borde bg-white md:hidden"
        // El ícono y el nombre quedan por encima de la orilla, pero toda la altura se puede tocar.
        claseEnlace="flex h-[calc(4rem+var(--orilla-abajo))] flex-col items-center justify-center gap-0.5 pb-(--orilla-abajo) text-xs font-medium"
      />
    </div>
  )
}
