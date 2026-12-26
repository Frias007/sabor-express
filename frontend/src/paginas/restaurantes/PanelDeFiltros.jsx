import { useId } from 'react'
import { DISTANCIAS, PRECIOS } from '../../lib/filtros.js'

function Interruptor({ nombre, marcado, alCambiar }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        checked={marcado}
        onChange={(evento) => alCambiar(evento.target.checked)}
        className="size-5 accent-marca"
      />
      {nombre}
    </label>
  )
}

/** Grupo donde se elige una sola opción; «Cualquiera» quita el filtro. */
function Grupo({ titulo, opciones, valor, alCambiar }) {
  const grupo = useId()
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{titulo}</legend>
      <div className="flex flex-wrap gap-2">
        {[{ valor: null, nombre: 'Cualquiera' }, ...opciones].map((opcion) => (
          <label
            key={opcion.nombre}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-borde-campo px-4 text-sm font-medium has-checked:border-marca has-checked:bg-marca has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-cuenta"
          >
            <input
              type="radio"
              name={grupo}
              checked={valor === opcion.valor}
              onChange={() => alCambiar(opcion.valor)}
              className="sr-only"
            />
            {opcion.nombre}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Los filtros de RF-02: abierto ahora, delivery, categoría, distancia y precio. */
export default function PanelDeFiltros({ filtros, categorias, cambiar }) {
  return (
    <div className="grid gap-5">
      <div>
        <Interruptor
          nombre="Abierto ahora"
          marcado={filtros.abierto}
          alCambiar={(valor) => cambiar('abierto', valor)}
        />
        <Interruptor
          nombre="Con delivery"
          marcado={filtros.delivery}
          alCambiar={(valor) => cambiar('delivery', valor)}
        />
      </div>
      <Grupo
        titulo="Tipo de comida"
        opciones={categorias.map(({ id, nombre }) => ({ valor: id, nombre }))}
        valor={filtros.categoria}
        alCambiar={(valor) => cambiar('categoria', valor)}
      />
      <Grupo
        titulo="Distancia"
        opciones={DISTANCIAS}
        valor={filtros.distancia}
        alCambiar={(valor) => cambiar('distancia', valor)}
      />
      <Grupo
        titulo="Precio promedio"
        opciones={PRECIOS}
        valor={filtros.precio}
        alCambiar={(valor) => cambiar('precio', valor)}
      />
    </div>
  )
}
