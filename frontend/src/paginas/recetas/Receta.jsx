import { IconCheck, IconGitFork, IconShoppingCart, IconStar } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import Aviso from '../../componentes/Aviso.jsx'
import BotonConCuenta from '../../componentes/BotonConCuenta.jsx'
import BotonGuardar from '../../componentes/BotonGuardar.jsx'
import { Esperando } from '../../componentes/Datos.jsx'
import { EtiquetaTipica, ValoracionDeReceta } from '../../componentes/DatosDeReceta.jsx'
import { Estrellas } from '../../componentes/Estrellas.jsx'
import FormularioDeOpinion from '../../componentes/FormularioDeOpinion.jsx'
import Volver from '../../componentes/Volver.jsx'
import { cambiarGuardada, obtenerReceta, valorarReceta } from '../../lib/api.js'
import { contar, enCantidad } from '../../lib/formatos.js'
import { useSesion } from '../../lib/sesion.js'
import { leerTengo } from '../../lib/tengo.js'
import { useConsulta } from '../../lib/useConsulta.js'
import NoEncontrada from '../NoEncontrada.jsx'

/** Ingredientes con su cantidad. Si la persona marcó los suyos, dice cuáles faltan. */
function Ingredientes({ ingredientes, tengo }) {
  return (
    <ul className="divide-y divide-borde">
      {ingredientes.map(({ id, nombre, cantidad, unidad, es_basico }) => {
        const falta = tengo.length > 0 && !es_basico && !tengo.includes(id)
        return (
          <li key={id} className="flex items-center gap-3 py-2.5">
            {falta ? (
              <IconShoppingCart size={18} className="shrink-0 text-tinta-suave" aria-hidden />
            ) : (
              <IconCheck size={18} className="shrink-0 text-recetas" aria-hidden />
            )}
            <span className="grow">
              {nombre}
              {falta && <span className="text-sm text-tinta-suave"> · te falta</span>}
            </span>
            <span className="shrink-0 text-right text-tinta-suave">
              {enCantidad(cantidad, unidad)}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/** Lo que opinó la gente y el botón para valorar (RF-17). */
function Opiniones({ receta }) {
  const { id, nombre, opiniones } = receta
  const [publicada, setPublicada] = useState(false)
  const ya_la_valore = receta.ya_la_valore || publicada
  const { usuario } = useSesion()
  const [parametros, setParametros] = useSearchParams()

  const cambiar = (abierto) => {
    const nuevos = new URLSearchParams(parametros)
    if (abierto) nuevos.set('valorar', '1')
    else nuevos.delete('valorar')
    setParametros(nuevos, { replace: true })
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Lo que dice quien la preparó</h2>
        {!ya_la_valore && (
          <BotonConCuenta
            motivo="Para valorar recetas necesitas una cuenta."
            volver={`/recetas/${id}?valorar=1`}
            area="recetas"
            variante="borde"
            Icono={IconStar}
            onClick={() => cambiar(true)}
          >
            Valorar
          </BotonConCuenta>
        )}
      </div>
      {ya_la_valore && <Aviso className="mt-3">Ya valoraste esta receta. ¡Gracias!</Aviso>}
      {opiniones.length === 0 && (
        <p className="mt-3 text-tinta-suave">Nadie la ha valorado todavía. ¿La preparaste?</p>
      )}
      <div className="divide-y divide-borde">
        {opiniones.map(({ id: clave, autor, estrellas, comentario }) => (
          <article key={clave} className="py-4">
            <div className="flex flex-wrap items-center gap-x-3">
              <h3 className="font-semibold">{autor}</h3>
              <Estrellas cantidad={estrellas} />
            </div>
            {comentario && <p className="mt-1 break-words whitespace-pre-line">{comentario}</p>}
          </article>
        ))}
      </div>

      {usuario && !ya_la_valore && parametros.has('valorar') && (
        <FormularioDeOpinion
          titulo={`¿Cómo te quedó «${nombre}»?`}
          pregunta="Tu comentario (si quieres)"
          area="recetas"
          accion={valorarReceta}
          pedido={{ receta_id: id }}
          alCerrar={() => cambiar(false)}
          alTerminar={() => {
            setPublicada(true)
            cambiar(false)
          }}
        />
      )}
    </section>
  )
}

/** Detalle de la receta: ingredientes, porciones y preparación (Figura 9). */
export default function Receta() {
  const id = Number(useParams().id)
  const navegar = useNavigate()
  const [parametros] = useSearchParams()
  const tengo = leerTengo(parametros)
  const consulta = useConsulta(
    obtenerReceta,
    useMemo(() => ({ id }), [id]),
  )

  if (consulta.error?.estado === 404) {
    return (
      <NoEncontrada
        titulo="No conseguimos esta receta"
        texto="Puede que el enlace esté mal escrito."
        destino="/recetas"
        boton="Ver recetas"
        area="recetas"
      />
    )
  }

  // Al pasar de una receta a su versión, no se muestra la anterior mientras llega la nueva.
  const receta = consulta.datos?.id === id ? consulta.datos : null
  if (!receta) return <Esperando consulta={{ ...consulta, cargando: !consulta.error }} />

  const { nombre, autor, es_mia, es_tipica, categorias, porciones, origen, versiones } = receta
  const rutaDeLaVersion = `/recetas/${id}/version`

  return (
    <article>
      <title>{`${nombre} · Sabor Express`}</title>
      <div className="flex justify-between gap-4">
        <Volver destino="/recetas" />
        <BotonGuardar
          tipo="receta"
          guardado={receta.guardada}
          accion={cambiarGuardada}
          pedido={{ receta_id: id }}
        />
      </div>

      <header className="mt-1 grid gap-2 rounded-tarjeta bg-recetas-suave p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold">{nombre}</h1>
          {es_tipica && <EtiquetaTipica />}
        </div>
        <p className="text-sm text-tinta-suave">
          {categorias.map((categoria) => categoria.nombre).join(' · ')} · de{' '}
          {es_mia ? 'tu autoría' : autor}
        </p>
        <ValoracionDeReceta receta={receta} />
        {origen && (
          <p className="flex items-start gap-2 text-sm">
            <IconGitFork size={18} className="mt-0.5 shrink-0 text-recetas" aria-hidden />
            <span>
              Es una versión de{' '}
              <Link
                to={`/recetas/${origen.id}`}
                className="font-medium underline underline-offset-4"
              >
                {origen.nombre}
              </Link>
              , de {origen.autor}.
            </span>
          </p>
        )}
      </header>

      <div className="mt-6 grid gap-8 lg:grid-cols-[22rem_1fr] lg:gap-12">
        <section>
          <h2 className="mb-1 text-xl font-semibold">Ingredientes</h2>
          <p className="mb-2 text-sm text-tinta-suave">
            Para {contar(porciones, 'porción', 'porciones')}
          </p>
          <Ingredientes ingredientes={receta.ingredientes} tengo={tengo} />
        </section>

        <div className="grid content-start gap-8">
          <section>
            <h2 className="mb-3 text-xl font-semibold">Preparación</h2>
            <ol className="grid gap-4">
              {receta.preparacion.split('\n').map((paso, posicion) => (
                <li key={posicion} className="flex gap-3">
                  <span
                    aria-hidden
                    className="grid size-7 shrink-0 place-items-center rounded-full bg-recetas text-sm font-semibold text-white"
                  >
                    {posicion + 1}
                  </span>
                  <span className="min-w-0 break-words">{paso}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-tarjeta border border-borde p-5">
            <h2 className="text-xl font-semibold">¿La haces distinto?</h2>
            <p className="mt-1 mb-4 text-tinta-suave">
              Crea tu versión a partir de esta. La original no cambia.
            </p>
            <BotonConCuenta
              motivo="Para crear tu versión necesitas una cuenta."
              volver={rutaDeLaVersion}
              area="recetas"
              Icono={IconGitFork}
              onClick={() => navegar(rutaDeLaVersion)}
              className="w-full sm:w-auto"
            >
              Crear mi versión
            </BotonConCuenta>
            {versiones.length > 0 && (
              <>
                <h3 className="mt-5 font-semibold">Versiones de la gente</h3>
                <ul>
                  {versiones.map((version) => (
                    <li key={version.id}>
                      <Link
                        to={`/recetas/${version.id}`}
                        className="inline-flex min-h-11 items-center underline underline-offset-4"
                      >
                        {version.nombre}, de {version.autor}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <Opiniones receta={receta} />
        </div>
      </div>
    </article>
  )
}
