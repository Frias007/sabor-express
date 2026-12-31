import { IconAdjustmentsHorizontal, IconLayoutGrid, IconList } from '@tabler/icons-react'
import { useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import AvisoUbicacion from '../../componentes/AvisoUbicacion.jsx'
import { BuscadorFijo, FilaFija } from '../../componentes/BarraFija.jsx'
import Buscador from '../../componentes/Buscador.jsx'
import { Esperando } from '../../componentes/Datos.jsx'
import Hoja from '../../componentes/Hoja.jsx'
import Pildoras, { Pildora } from '../../componentes/Pildoras.jsx'
import TarjetaRestaurante from '../../componentes/TarjetaRestaurante.jsx'
import { buscarRestaurantes, obtenerCategoriasParaFiltrar } from '../../lib/api.js'
import {
  conCambio,
  cuantosFiltros,
  leerFiltros,
  ORDENES,
  sinFiltros,
} from '../../lib/filtros.js'
import { contar } from '../../lib/formatos.js'
import { useUbicacion } from '../../lib/ubicacion.js'
import { useConsulta } from '../../lib/useConsulta.js'
import { volverALaLista } from '../../lib/volverALaLista.js'
import PanelDeFiltros from './PanelDeFiltros.jsx'

function Vista({ enCuadricula, cambiar }) {
  const boton = (activa) =>
    `grid size-11 place-items-center rounded-campo ${activa ? 'bg-marca-suave text-marca' : 'text-tinta-suave'}`
  return (
    <div role="group" aria-label="Cómo ver los resultados" className="flex">
      <button
        type="button"
        aria-label="Ver en lista"
        aria-pressed={!enCuadricula}
        onClick={() => cambiar('vista', null)}
        className={boton(!enCuadricula)}
      >
        <IconList size={22} aria-hidden />
      </button>
      <button
        type="button"
        aria-label="Ver en cuadrícula"
        aria-pressed={enCuadricula}
        onClick={() => cambiar('vista', 'cuadricula')}
        className={boton(enCuadricula)}
      >
        <IconLayoutGrid size={22} aria-hidden />
      </button>
    </div>
  )
}

function SinResultados({ texto, hayFiltros, quitarFiltros, verTodos }) {
  return (
    <div className="rounded-tarjeta bg-superficie px-5 py-10 text-center">
      <h2 className="text-xl font-semibold">
        {texto ? `No conseguimos nada con «${texto}»` : 'No conseguimos locales así'}
      </h2>
      <p className="mt-2 text-tinta-suave">
        {hayFiltros
          ? 'Prueba quitando los filtros.'
          : 'Prueba con otra palabra, por ejemplo «pizza» o «arepa».'}
      </p>
      <button
        type="button"
        onClick={hayFiltros ? quitarFiltros : verTodos}
        className="mt-5 min-h-11 rounded-campo bg-marca px-4 font-semibold text-white"
      >
        {hayFiltros ? 'Quitar filtros' : 'Ver todos los locales'}
      </button>
    </div>
  )
}

/** Resultados de búsqueda: texto, filtros, orden y vista (RF-01 a RF-04). */
export default function Resultados() {
  const [parametros, setParametros] = useSearchParams()
  const [hojaAbierta, setHojaAbierta] = useState(false)
  const { punto } = useUbicacion()

  const filtros = useMemo(() => leerFiltros(parametros), [parametros])
  const pedido = useMemo(() => ({ ...filtros, punto }), [filtros, punto])
  const consulta = useConsulta(buscarRestaurantes, pedido)
  const { datos: restaurantes, atrasados } = consulta
  const { datos: categorias = [] } = useConsulta(obtenerCategoriasParaFiltrar)

  // «replace» evita que cada filtro sume un paso al botón de volver.
  // Se parte siempre de la dirección actual: así dos toques seguidos no se pisan.
  const actualizar = (cambio) =>
    setParametros(cambio(new URLSearchParams(window.location.search)), { replace: true })
  const comienzo = useRef(null)
  const cambiar = (nombre, valor) => {
    actualizar((actuales) => conCambio(actuales, nombre, valor))
    if (nombre !== 'vista') volverALaLista(comienzo.current)
  }
  const quitarFiltros = () => actualizar(sinFiltros)

  const enCuadricula = parametros.get('vista') === 'cuadricula'
  const activos = cuantosFiltros(filtros)
  const encontrados = restaurantes?.length ?? 0

  const panel = <PanelDeFiltros filtros={filtros} categorias={categorias} cambiar={cambiar} />

  return (
    <>
      <title>Restaurantes · Sabor Express</title>
      <h1 className="mb-1 text-2xl font-semibold">Restaurantes</h1>

      <BuscadorFijo>
        <Buscador
          key={filtros.texto}
          inicial={filtros.texto}
          alBuscar={(texto) => cambiar('q', texto)}
          alBorrar={() => cambiar('q', null)}
        />
      </BuscadorFijo>
      {/* En la computadora, los tipos de comida están siempre a la vista en los filtros. */}
      <FilaFija className="lg:hidden">
        <Pildoras
          etiqueta="Tipos de comida"
          opciones={[
            { valor: null, nombre: 'Todos' },
            ...categorias.map(({ id, nombre }) => ({ valor: id, nombre })),
          ]}
          elegida={filtros.categoria}
          alElegir={(id) => cambiar('categoria', id)}
        />
      </FilaFija>

      <div className="grid items-start gap-x-8 lg:mt-2 gap-y-3 lg:grid-cols-[18rem_1fr]">
        <aside className="sticky top-[calc(var(--tope)+2rem)] max-h-[calc(100dvh-var(--tope)-4rem)] overflow-y-auto rounded-tarjeta border border-borde p-5 max-lg:hidden">
          <div className="mb-3 flex min-h-11 items-center justify-between">
            <h2 className="text-xl font-semibold">Filtros</h2>
            {activos > 0 && (
              <button
                type="button"
                onClick={quitarFiltros}
                className="min-h-11 text-sm font-medium text-marca hover:underline"
              >
                Quitar filtros
              </button>
            )}
          </div>
          {panel}
        </aside>

        <div className="grid min-w-0 gap-3">
          <div className="sin-barra -mx-4 flex gap-2 overflow-x-auto px-4 py-1 lg:hidden">
            <Pildora activa={activos > 0} onClick={() => setHojaAbierta(true)}>
              <IconAdjustmentsHorizontal size={18} aria-hidden />
              Filtros{activos > 0 && ` (${activos})`}
            </Pildora>
            <Pildora activa={filtros.abierto} onClick={() => cambiar('abierto', !filtros.abierto)}>
              Abierto ahora
            </Pildora>
            <Pildora activa={filtros.delivery} onClick={() => cambiar('delivery', !filtros.delivery)}>
              Delivery
            </Pildora>
          </div>

          <AvisoUbicacion />

          <div
            ref={comienzo}
            className="flex scroll-mt-[calc(var(--tapado)+0.5rem)] flex-wrap items-center justify-between gap-x-4"
          >
            <p role="status" className="font-semibold">
              {atrasados ? 'Buscando…' : restaurantes && contar(encontrados, 'local', 'locales')}
            </p>
            <div className="flex items-center justify-between gap-2 max-sm:w-full">
              <label className="flex items-center gap-2 text-sm">
                <span className="sr-only">Ordenar por</span>
                <select
                  value={filtros.orden}
                  onChange={(evento) => cambiar('orden', evento.target.value)}
                  className="h-11 rounded-campo border border-borde-campo bg-white px-3 text-base"
                >
                  {ORDENES.map(({ valor, nombre }) => (
                    <option key={valor} value={valor}>
                      {nombre}
                    </option>
                  ))}
                </select>
              </label>
              <Vista enCuadricula={enCuadricula} cambiar={cambiar} />
            </div>
          </div>

          <h2 className="sr-only">Locales encontrados</h2>
          <Esperando consulta={consulta} />
          {restaurantes && encontrados === 0 && !atrasados && (
            <SinResultados
              texto={filtros.texto}
              hayFiltros={activos > 0}
              quitarFiltros={quitarFiltros}
              verTodos={() => cambiar('q', null)}
            />
          )}
          <ul
            className={`grid gap-3 ${enCuadricula ? 'grid-cols-2 md:grid-cols-3' : ''} ${atrasados ? 'opacity-50' : ''}`}
          >
            {restaurantes?.map((restaurante) => (
              <li key={restaurante.id}>
                <TarjetaRestaurante
                  restaurante={restaurante}
                  tipo={filtros.categoria}
                  enCuadricula={enCuadricula}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>

      {hojaAbierta && (
        <Hoja titulo="Filtros" alCerrar={() => setHojaAbierta(false)}>
          {panel}
          <div className="sticky bottom-0 -mx-4 mt-4 -mb-[calc(1.5rem+var(--orilla-abajo))] flex gap-3 border-t border-borde bg-white p-4 pb-[calc(1rem+var(--orilla-abajo))] sm:-mx-6 sm:-mb-6 sm:px-6 sm:pb-4">
            <button
              type="button"
              onClick={quitarFiltros}
              disabled={activos === 0}
              className="min-h-12 rounded-campo border border-borde-campo px-4 font-medium disabled:border-borde disabled:text-tinta-suave"
            >
              Quitar filtros
            </button>
            <button
              type="button"
              onClick={() => setHojaAbierta(false)}
              className="min-h-12 grow rounded-campo bg-marca px-4 font-semibold text-white"
            >
              {atrasados ? 'Buscando…' : `Ver ${contar(encontrados, 'local', 'locales')}`}
            </button>
          </div>
        </Hoja>
      )}
    </>
  )
}
