import {
  IconBuildingStore,
  IconHeart,
  IconLogout,
  IconPlus,
  IconShieldCheck,
} from '@tabler/icons-react'
import { useEffect } from 'react'
import Acceso from '../../componentes/Acceso.jsx'
import Boton from '../../componentes/Boton.jsx'
import { Esperando } from '../../componentes/Datos.jsx'
import TarjetaReceta from '../../componentes/TarjetaReceta.jsx'
import { actualizarSesion, obtenerMisRecetas } from '../../lib/api.js'
import { useSesion } from '../../lib/sesion.js'
import { useConsulta } from '../../lib/useConsulta.js'

const GESTION = {
  USUARIO: {
    a: '/gestion/registrar',
    Icono: IconBuildingStore,
    titulo: '¿Tienes un restaurante?',
    texto: 'Regístralo o reclámalo, si ya aparece en la app.',
  },
  DUEÑO: {
    a: '/gestion/dueno',
    Icono: IconBuildingStore,
    titulo: 'Panel del dueño',
    texto: 'Actualiza tu local, tu menú y responde reseñas.',
  },
  ADMINISTRADOR: {
    a: '/gestion/administrador',
    Icono: IconShieldCheck,
    titulo: 'Panel del administrador',
    texto: 'Aprueba locales, modera y gestiona el contenido.',
  },
}

/** Mi cuenta: datos, guardados, recetas propias y el camino a cada panel (Figura 20). */
export default function MiCuenta() {
  const { usuario } = useSesion()
  const recetas = useConsulta(obtenerMisRecetas)

  // El equipo asigna el rol de administrador por fuera de la app: aquí se pone al día.
  useEffect(() => {
    actualizarSesion()
  }, [])

  return (
    <div className="grid gap-6">
      <title>Mi cuenta · Sabor Express</title>
      <header className="rounded-hoja bg-cuenta-suave p-5 md:p-8">
        <h1 className="text-2xl font-semibold">Mi cuenta</h1>
        <p className="mt-3 font-medium">{usuario.region.saludo}</p>
        <dl className="mt-1 grid gap-x-8 gap-y-2 sm:grid-cols-3">
          {[
            ['Nombre', usuario.nombre],
            ['Correo', usuario.correo],
            ['Estado', usuario.region.estado],
          ].map(([dato, valor]) => (
            <div key={dato} className="min-w-0">
              <dt className="text-sm text-tinta-suave">{dato}</dt>
              <dd className="font-medium break-words">{valor}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="grid gap-3 md:grid-cols-2">
        <Acceso
          a="/cuenta/guardados"
          area="cuenta"
          Icono={IconHeart}
          titulo="Favoritos y recetas guardadas"
          texto="Los locales y las recetas que no quieres perder."
        />
        <Acceso area="gestion" {...GESTION[usuario.rol]} />
      </div>

      <section>
        <div className="mb-2 flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">Mis recetas</h2>
          <Boton
            area="recetas"
            variante="texto"
            Icono={IconPlus}
            a="/recetas/nueva"
            className="-mr-2"
          >
            Crear receta
          </Boton>
        </div>
        <Esperando consulta={recetas} />
        {recetas.datos?.length === 0 && (
          <p className="rounded-tarjeta bg-superficie px-5 py-6 text-center text-tinta-suave">
            Aún no has publicado recetas. Comparte la que mejor te queda.
          </p>
        )}
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {recetas.datos?.map((receta) => (
            <li key={receta.id}>
              <TarjetaReceta receta={receta} />
            </li>
          ))}
        </ul>
      </section>

      <div>
        <Boton variante="borde" Icono={IconLogout} a="/cuenta/salir">
          Cerrar sesión
        </Boton>
      </div>
    </div>
  )
}
