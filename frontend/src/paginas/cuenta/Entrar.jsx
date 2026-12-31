import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import Aviso from '../../componentes/Aviso.jsx'
import { Campo, Lista } from '../../componentes/Campo.jsx'
import Formulario from '../../componentes/Formulario.jsx'
import { iniciarSesion, obtenerRegiones, registrarse } from '../../lib/api.js'
import { espacioDe, leerVolver, useSesion } from '../../lib/sesion.js'
import { useConsulta } from '../../lib/useConsulta.js'
import { useEnvio } from '../../lib/useEnvio.js'

function IniciarSesion() {
  const envio = useEnvio(iniciarSesion)
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  return (
    <Formulario
      envio={envio}
      alEnviar={() => envio.enviar({ correo, clave })}
      boton="Iniciar sesión"
      area="cuenta"
    >
      <Campo
        etiqueta="Correo"
        type="email"
        autoComplete="email"
        placeholder="nombre@correo.com"
        valor={correo}
        alCambiar={setCorreo}
        error={envio.errores.correo}
      />
      <Campo
        etiqueta="Contraseña"
        type="password"
        autoComplete="current-password"
        valor={clave}
        alCambiar={setClave}
        error={envio.errores.clave}
      />
    </Formulario>
  )
}

function Registrarse() {
  const envio = useEnvio(registrarse)
  const { datos: regiones = [], cargando } = useConsulta(obtenerRegiones)
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [region, setRegion] = useState('')
  return (
    <Formulario
      envio={envio}
      alEnviar={() => envio.enviar({ nombre, correo, clave, region_id: Number(region) || null })}
      boton="Crear mi cuenta"
      area="cuenta"
    >
      <Campo
        etiqueta="Tu nombre"
        ayuda="Así firmarás tus reseñas y recetas."
        autoComplete="name"
        maxLength={100}
        valor={nombre}
        alCambiar={setNombre}
        error={envio.errores.nombre}
      />
      <Campo
        etiqueta="Correo"
        type="email"
        autoComplete="email"
        placeholder="nombre@correo.com"
        valor={correo}
        alCambiar={setCorreo}
        error={envio.errores.correo}
      />
      <Campo
        etiqueta="Contraseña"
        ayuda="Usa 8 caracteres o más, y que no sea la misma de otro sitio."
        type="password"
        autoComplete="new-password"
        valor={clave}
        alCambiar={setClave}
        error={envio.errores.clave}
      />
      <Lista
        etiqueta="¿De qué estado eres?"
        ayuda="Para saludarte como en tu tierra."
        opciones={[
          { valor: '', nombre: cargando ? 'Un momento…' : 'Elige tu estado' },
          ...regiones.map(({ id, estado }) => ({ valor: id, nombre: estado })),
        ]}
        valor={region}
        alCambiar={setRegion}
        error={envio.errores.region_id}
      />
    </Formulario>
  )
}

function Opcion({ a, activa, children }) {
  return (
    <Link
      to={a}
      replace
      aria-current={activa ? 'page' : undefined}
      className={`grid min-h-11 place-items-center rounded-campo px-2 text-center font-medium ${
        activa ? 'bg-white text-cuenta shadow-tarjeta' : 'text-tinta-suave'
      }`}
    >
      {children}
    </Link>
  )
}

/**
 * Iniciar sesión o registrarse (RF-10). Al entrar, cada persona llega a su espacio
 * según su rol (Figura 20), o vuelve a lo que estaba haciendo si traía «volver».
 */
export default function Entrar({ registro = false }) {
  const navegar = useNavigate()
  const [parametros] = useSearchParams()
  const { usuario } = useSesion()
  const volver = leerVolver(parametros)
  const busqueda = parametros.size > 0 ? `?${parametros}` : ''

  if (usuario) return <Navigate to={volver ?? espacioDe(usuario)} replace />

  return (
    <div className="mx-auto grid max-w-md gap-5">
      <title>{`${registro ? 'Crear cuenta' : 'Iniciar sesión'} · Sabor Express`}</title>
      <div>
        <h1 className="text-2xl font-semibold">
          {registro ? 'Crea tu cuenta' : 'Entra a tu cuenta'}
        </h1>
        <p className="mt-1 text-tinta-suave">
          Opina, guarda tus favoritos y comparte tus recetas.
        </p>
      </div>

      {volver && (
        <Aviso tipo="nota">Al entrar, te llevamos de vuelta a lo que estabas haciendo.</Aviso>
      )}

      <nav
        aria-label="Entrar o registrarse"
        className="grid grid-cols-2 gap-1 rounded-tarjeta bg-cuenta-suave p-1"
      >
        <Opcion a={`/cuenta/entrar${busqueda}`} activa={!registro}>
          Iniciar sesión
        </Opcion>
        <Opcion a={`/cuenta/registrarse${busqueda}`} activa={registro}>
          Registrarse
        </Opcion>
      </nav>

      {registro ? <Registrarse /> : <IniciarSesion />}

      <button
        type="button"
        onClick={() => navegar('/')}
        className="min-h-11 font-medium text-tinta-suave underline underline-offset-4"
      >
        Seguir sin cuenta
      </button>
    </div>
  )
}
