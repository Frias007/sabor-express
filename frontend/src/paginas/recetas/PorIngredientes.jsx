import { IconX } from '@tabler/icons-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import Boton from '../../componentes/Boton.jsx'
import { Campo, Pildoras } from '../../componentes/Campo.jsx'
import { Esperando } from '../../componentes/Datos.jsx'
import TarjetaReceta from '../../componentes/TarjetaReceta.jsx'
import Volver from '../../componentes/Volver.jsx'
import { buscarPorIngredientes, obtenerIngredientes } from '../../lib/api.js'
import { contar } from '../../lib/formatos.js'
import { escribirTengo, leerTengo } from '../../lib/tengo.js'
import { sinAcentos } from '../../lib/textos.js'
import { useConsulta } from '../../lib/useConsulta.js'

const aOpcion = ({ id, nombre }) => ({ valor: id, nombre })

function Resultados({ tengo, vez }) {
  const titulo = useRef(null)
  const consulta = useConsulta(
    buscarPorIngredientes,
    useMemo(() => ({ tengo }), [tengo]),
  )

  // Lo que faltaba con la lista anterior ya no es verdad: mejor esperar la respuesta nueva.
  const recetas = consulta.atrasados ? undefined : consulta.datos

  // En el teléfono los resultados quedan debajo de la lista: hay que llevar hasta ellos.
  useEffect(() => {
    titulo.current.focus({ preventScroll: true })
    titulo.current.scrollIntoView({ block: 'start' })
  }, [tengo, vez])

  return (
    <section>
      <h2
        ref={titulo}
        tabIndex={-1}
        className="mb-3 scroll-mt-4 text-xl font-semibold outline-none md:scroll-mt-20"
      >
        Lo que puedes preparar
      </h2>
      <Esperando consulta={{ ...consulta, cargando: !recetas && !consulta.error }} />
      {recetas?.length === 0 && (
        <p className="rounded-tarjeta bg-superficie px-5 py-8 text-center">
          <strong className="mb-1 block font-semibold">Todavía no alcanza para una receta</strong>
          Marca más ingredientes y vuelve a buscar.
        </p>
      )}
      <ul className="grid gap-3">
        {recetas?.map((receta) => (
          <li key={receta.id}>
            <TarjetaReceta receta={receta} busqueda={escribirTengo(tengo)} />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Marcar lo que hay en casa y ver qué se puede cocinar (RF-16, Figuras 9 y 17). */
export default function PorIngredientes() {
  const navegar = useNavigate()
  const [parametros] = useSearchParams()
  const buscados = useMemo(() => leerTengo(parametros), [parametros])
  const [marcados, setMarcados] = useState(buscados)
  const [filtro, setFiltro] = useState('')
  // Cuenta las búsquedas: repetir la misma también lleva a los resultados.
  const [vez, setVez] = useState(0)
  const lista = useConsulta(obtenerIngredientes)
  const ingredientes = lista.datos ?? []

  const paraMarcar = ingredientes.filter(({ es_basico }) => !es_basico)
  const visibles = paraMarcar.filter(({ nombre }) =>
    sinAcentos(nombre).includes(sinAcentos(filtro.trim())),
  )
  const elegidos = paraMarcar.filter(({ id }) => marcados.includes(id))
  const quitar = (id) => setMarcados(marcados.filter((marcado) => marcado !== id))

  return (
    <>
      <title>¿Qué tienes en casa? · Sabor Express</title>
      <Volver destino="/recetas" />
      <h1 className="mt-1 text-2xl font-semibold">¿Qué tienes en casa?</h1>
      <p className="mt-1 mb-4 text-tinta-suave">
        Marca tus ingredientes. La sal, el agua y el aceite no hacen falta: esos los damos por
        puestos.
      </p>

      <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-10">
        <div className="grid gap-4">
          <Campo
            etiqueta="Busca un ingrediente"
            type="search"
            placeholder="Plátano, huevo, queso…"
            valor={filtro}
            alCambiar={setFiltro}
          />
          <Esperando consulta={lista} />
          <Pildoras
            titulo="Ingredientes"
            tituloOculto
            area="recetas"
            varias
            opciones={visibles.map(aOpcion)}
            elegidas={marcados}
            alCambiar={setMarcados}
          />
          {ingredientes.length > 0 && visibles.length === 0 && (
            <p className="text-tinta-suave">Ninguna receta usa «{filtro}» todavía.</p>
          )}

          <div className="sticky bottom-[calc(4rem+var(--orilla-abajo))] z-10 -mx-4 grid gap-2 border-t border-borde bg-white px-4 py-3 md:static md:mx-0 md:border-0 md:p-0">
            {elegidos.length > 0 && (
              <ul
                aria-label="Lo que marcaste"
                className="sin-barra -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0"
              >
                {elegidos.map(({ id, nombre }) => (
                  <li key={id} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => quitar(id)}
                      className="inline-flex min-h-11 items-center gap-1 rounded-full bg-recetas-suave pr-2 pl-3 text-sm font-medium"
                    >
                      <span className="sr-only">Quitar </span>
                      {nombre}
                      <IconX size={16} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <Boton
              area="recetas"
              disabled={marcados.length === 0}
              onClick={() => {
                navegar({ search: escribirTengo(marcados) }, { replace: true })
                setVez(vez + 1)
              }}
              className="min-h-12"
            >
              {marcados.length === 0
                ? 'Marca lo que tienes'
                : `Buscar con ${contar(marcados.length, 'ingrediente')}`}
            </Boton>
          </div>
        </div>

        {buscados.length > 0 && <Resultados tengo={buscados} vez={vez} />}
      </div>
    </>
  )
}
