import { IconBasket, IconPlus } from '@tabler/icons-react'
import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import Acceso from '../../componentes/Acceso.jsx'
import Boton from '../../componentes/Boton.jsx'
import BotonConCuenta from '../../componentes/BotonConCuenta.jsx'
import Buscador from '../../componentes/Buscador.jsx'
import { Esperando } from '../../componentes/Datos.jsx'
import TarjetaReceta from '../../componentes/TarjetaReceta.jsx'
import { buscarRecetas, obtenerCategoriasDeReceta } from '../../lib/api.js'
import { AREAS } from '../../lib/areas.js'
import { conCambio } from '../../lib/filtros.js'
import { contar } from '../../lib/formatos.js'
import { useConsulta } from '../../lib/useConsulta.js'

/** Buscador de recetas por nombre y categoría, con las mejor valoradas primero (RF-15). */
export default function Recetas() {
  const navegar = useNavigate()
  const [parametros, setParametros] = useSearchParams()
  const texto = parametros.get('q') ?? ''
  const categoria = Number(parametros.get('categoria')) || null

  const { datos: categorias = [] } = useConsulta(obtenerCategoriasDeReceta)
  const consulta = useConsulta(
    buscarRecetas,
    useMemo(() => ({ texto, categoria }), [texto, categoria]),
  )

  const { datos: recetas, atrasados } = consulta

  const cambiar = (nombre, valor) =>
    setParametros(conCambio(new URLSearchParams(window.location.search), nombre, valor), {
      replace: true,
    })

  return (
    <>
      <title>Recetas · Sabor Express</title>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
        <h1 className="text-2xl font-semibold">Recetas</h1>
        <BotonConCuenta
          motivo="Para publicar tus recetas necesitas una cuenta."
          volver="/recetas/nueva"
          area="recetas"
          variante="texto"
          Icono={IconPlus}
          onClick={() => navegar('/recetas/nueva')}
          className="-mr-2"
        >
          Crear receta
        </BotonConCuenta>
      </div>

      <div className="grid gap-3">
        <Buscador
          key={texto}
          inicial={texto}
          area="recetas"
          etiqueta="Busca una receta por su nombre"
          ejemplo="Pabellón, tortilla, sopa…"
          alBuscar={(nuevo) => cambiar('q', nuevo)}
          alBorrar={() => cambiar('q', null)}
        />
        <Acceso
          a="/recetas/ingredientes"
          area="recetas"
          Icono={IconBasket}
          titulo="¿Qué tienes en casa?"
          texto="Marca tus ingredientes y te decimos qué puedes preparar."
        />
        <div
          role="group"
          aria-label="Categorías"
          className="sin-barra -mx-4 flex gap-2 overflow-x-auto px-4 py-1"
        >
          {[{ id: null, nombre: 'Todas' }, ...categorias].map(({ id, nombre }) => (
            <button
              key={nombre}
              type="button"
              aria-pressed={categoria === id}
              onClick={() => cambiar('categoria', id)}
              className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium ${
                categoria === id
                  ? `${AREAS.recetas.borde} ${AREAS.recetas.fuerte}`
                  : 'border-borde-campo bg-white'
              }`}
            >
              {nombre}
            </button>
          ))}
        </div>

        <p role="status" className="font-semibold">
          {atrasados ? 'Buscando…' : recetas && contar(recetas.length, 'receta')}
        </p>
        <h2 className="sr-only">Recetas encontradas</h2>
        <Esperando consulta={consulta} />
        {recetas?.length === 0 && !atrasados && (
          <div className="rounded-tarjeta bg-superficie px-5 py-10 text-center">
            <h3 className="text-xl font-semibold">
              {texto ? `No conseguimos recetas con «${texto}»` : 'Aún no hay recetas aquí'}
            </h3>
            <p className="mt-2 mb-6 text-tinta-suave">
              Prueba con otra palabra o mira todas las recetas.
            </p>
            <Boton
              area="recetas"
              onClick={() => setParametros({}, { replace: true })}
            >
              Ver todas
            </Boton>
          </div>
        )}
        <ul
          className={`grid gap-3 md:grid-cols-2 lg:grid-cols-3 ${atrasados ? 'opacity-50' : ''}`}
        >
          {recetas?.map((receta) => (
            <li key={receta.id}>
              <TarjetaReceta receta={receta} />
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
