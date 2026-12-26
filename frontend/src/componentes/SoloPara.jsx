import { IconLock } from '@tabler/icons-react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { espacioDe, useSesion } from '../lib/sesion.js'
import Boton from './Boton.jsx'
import { Cargando } from './Datos.jsx'

const NOMBRES = { DUEÑO: 'los dueños de restaurantes', ADMINISTRADOR: 'el administrador' }

/**
 * Cuida las pantallas que piden cuenta o un rol (RNF-06). Es la puerta, no la
 * cerradura: el permiso de verdad lo revisa la cocina en cada pedido.
 */
export default function SoloPara({ rol }) {
  const { usuario, cargando } = useSesion()
  const { pathname, search } = useLocation()

  if (cargando) return <Cargando />
  if (!usuario) {
    // Quien toca «Mi cuenta» no iba a un sitio en particular: al entrar, llega al
    // espacio de su rol (Figura 20). Los demás vuelven a la pantalla que pidieron.
    const volver =
      pathname === '/cuenta' ? '' : `?${new URLSearchParams({ volver: pathname + search })}`
    return <Navigate to={`/cuenta/entrar${volver}`} replace />
  }
  if (rol && usuario.rol !== rol) {
    return (
      <section className="py-16 text-center">
        <title>Sin permiso · Sabor Express</title>
        <IconLock size={36} className="mx-auto text-gestion" aria-hidden />
        <h1 className="mt-3 text-2xl font-semibold">Esta parte es solo para {NOMBRES[rol]}</h1>
        <p className="mt-2 mb-6 text-tinta-suave">Tu cuenta no tiene ese permiso.</p>
        <Boton area="cuenta" a={espacioDe(usuario)}>
          Ir a mi espacio
        </Boton>
      </section>
    )
  }
  return <Outlet />
}
