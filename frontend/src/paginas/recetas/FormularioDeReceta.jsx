import { IconPlus, IconTrash } from '@tabler/icons-react'
import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import Boton from '../../componentes/Boton.jsx'
import {
  AreaDeTexto,
  Campo,
  Lista,
  MensajeDeError,
  Pildoras,
} from '../../componentes/Campo.jsx'
import Formulario from '../../componentes/Formulario.jsx'
import { obtenerCategoriasDeReceta, obtenerIngredientes, publicarReceta } from '../../lib/api.js'
import { UNIDADES } from '../../lib/unidades.js'
import { useConsulta } from '../../lib/useConsulta.js'
import { useEnvio } from '../../lib/useEnvio.js'

const OPCIONES_DE_UNIDAD = UNIDADES.map((unidad) => ({ valor: unidad, nombre: unidad }))

const FILA_VACIA = { nombre: '', cantidad: '', unidad: 'unidades' }

// Lo que acepta la API: más ingredientes que esto no es una receta.
const MAXIMO_DE_INGREDIENTES = 100

/** «2.00» → «2» y «0.50» → «0,5», como se escribe en Venezuela. */
const comoSeEscribe = (cantidad) => String(Number(cantidad)).replace('.', ',')

/** Con qué empieza el formulario: en blanco o con la copia de otra receta. */
function valoresIniciales(original) {
  if (!original) {
    return { nombre: '', porciones: '', categorias: [], ingredientes: [FILA_VACIA], preparacion: '' }
  }
  return {
    nombre: original.nombre,
    porciones: String(original.porciones),
    categorias: original.categorias.map(({ id }) => id),
    ingredientes: original.ingredientes.map(({ nombre, cantidad, unidad }) => ({
      nombre,
      cantidad: comoSeEscribe(cantidad),
      unidad,
    })),
    preparacion: original.preparacion,
  }
}

function Ingredientes({ filas, cambiar, error }) {
  const sugerencias = useId()
  const { datos: conocidos = [] } = useConsulta(obtenerIngredientes)

  const editar = (posicion, cambio) =>
    cambiar(filas.map((fila, i) => (i === posicion ? { ...fila, ...cambio } : fila)))

  return (
    <fieldset>
      <legend className="mb-1 font-medium">Ingredientes</legend>
      <datalist id={sugerencias}>
        {conocidos.map(({ id, nombre }) => (
          <option key={id} value={nombre} />
        ))}
      </datalist>
      <ul className="grid gap-3">
        {filas.map((fila, posicion) => (
          <li
            key={posicion}
            className="grid grid-cols-[5rem_1fr_auto] gap-2 rounded-campo bg-superficie p-3 sm:grid-cols-[2fr_1fr_9.5rem_auto]"
          >
            <Campo
              etiqueta={<>Ingrediente<span className="sr-only"> {posicion + 1}</span></>}
              className="col-span-full sm:col-span-1"
              list={sugerencias}
              maxLength={80}
              placeholder="Plátano"
              valor={fila.nombre}
              alCambiar={(nombre) => editar(posicion, { nombre })}
            />
            <Campo
              etiqueta="Cantidad"
              inputMode="decimal"
              placeholder="2"
              valor={fila.cantidad}
              alCambiar={(cantidad) => editar(posicion, { cantidad })}
            />
            <Lista
              etiqueta="Unidad"
              opciones={OPCIONES_DE_UNIDAD}
              valor={fila.unidad}
              alCambiar={(unidad) => editar(posicion, { unidad })}
            />
            <button
              type="button"
              aria-label={`Quitar ${fila.nombre || `el ingrediente ${posicion + 1}`}`}
              onClick={() => cambiar(filas.filter((_, i) => i !== posicion))}
              className="grid h-12 w-11 place-items-center self-end rounded-campo text-tinta-suave hover:text-error"
            >
              <IconTrash size={20} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <MensajeDeError>{error}</MensajeDeError>
      <Boton
        area="recetas"
        variante="texto"
        Icono={IconPlus}
        onClick={() => cambiar([...filas, FILA_VACIA])}
        disabled={filas.length >= MAXIMO_DE_INGREDIENTES}
        className="-ml-2"
      >
        Agregar ingrediente
      </Boton>
    </fieldset>
  )
}

/** Formulario para una receta nueva (RF-17) o la versión de otra (RF-18, Figura 10). */
export default function FormularioDeReceta({ original }) {
  const navegar = useNavigate()
  const envio = useEnvio(publicarReceta)
  const [receta, setReceta] = useState(() => valoresIniciales(original))
  const { datos: categorias = [] } = useConsulta(obtenerCategoriasDeReceta)
  const cambiar = (campo) => (valor) => setReceta((actual) => ({ ...actual, [campo]: valor }))

  const publicar = async () => {
    const { ok, datos } = await envio.enviar({
      ...receta,
      porciones: Number(receta.porciones),
      receta_origen_id: original?.id ?? null,
    })
    if (ok) navegar(`/recetas/${datos.id}`, { replace: true })
  }

  return (
    <Formulario
      envio={envio}
      alEnviar={publicar}
      boton="Publicar receta"
      area="recetas"
      className="grid max-w-2xl gap-5"
    >
      <Campo
        etiqueta="Nombre de la receta"
        maxLength={150}
        placeholder="Tortilla con queso"
        valor={receta.nombre}
        alCambiar={cambiar('nombre')}
        error={envio.errores.nombre}
      />
      <Pildoras
        titulo="Categorías"
        area="recetas"
        varias
        opciones={categorias.map(({ id, nombre }) => ({ valor: id, nombre }))}
        elegidas={receta.categorias}
        alCambiar={cambiar('categorias')}
        error={envio.errores.categorias}
      />
      <Campo
        etiqueta="¿Para cuántas porciones?"
        className="max-w-60"
        inputMode="numeric"
        placeholder="4"
        valor={receta.porciones}
        alCambiar={cambiar('porciones')}
        error={envio.errores.porciones}
      />
      <Ingredientes
        filas={receta.ingredientes}
        cambiar={cambiar('ingredientes')}
        error={envio.errores.ingredientes}
      />
      <AreaDeTexto
        etiqueta="Preparación"
        ayuda="Escribe un paso en cada línea."
        rows={8}
        maxLength={10_000}
        valor={receta.preparacion}
        alCambiar={cambiar('preparacion')}
        error={envio.errores.preparacion}
      />
    </Formulario>
  )
}
