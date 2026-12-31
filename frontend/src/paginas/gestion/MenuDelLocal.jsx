import { IconPencil, IconPlus } from '@tabler/icons-react'
import { useState } from 'react'
import { useOutletContext } from 'react-router'
import Boton from '../../componentes/Boton.jsx'
import { Campo, Casilla } from '../../componentes/Campo.jsx'
import Confirmar from '../../componentes/Confirmar.jsx'
import Formulario from '../../componentes/Formulario.jsx'
import Hoja from '../../componentes/Hoja.jsx'
import { guardarPlato, quitarPlato } from '../../lib/api.js'
import { enBolivares, enDolares } from '../../lib/formatos.js'
import { useEnvio } from '../../lib/useEnvio.js'
import { useGuardado } from '../../lib/useGuardado.js'

const PLATO_NUEVO = { nombre: '', precio_usd: '', disponible: true }

function FormularioDePlato({ plato, restaurante_id, alCerrar, alQuitar }) {
  const envio = useEnvio(guardarPlato)
  const [nombre, setNombre] = useState(plato.nombre)
  const [precio, setPrecio] = useState(plato.precio_usd.replace('.', ','))
  const [disponible, setDisponible] = useState(plato.disponible)

  const { comparar } = useGuardado([nombre, precio, disponible], Boolean(plato.id))

  const guardar = async () => {
    const { ok } = await envio.enviar({
      id: plato.id,
      restaurante_id,
      nombre,
      precio_usd: precio,
      disponible,
    })
    if (ok) alCerrar()
  }

  return (
    <Hoja titulo={plato.id ? 'Editar plato' : 'Agregar plato'} alCerrar={alCerrar}>
      <Formulario
        envio={envio}
        alEnviar={guardar}
        boton="Guardar plato"
        area="gestion"
        guardado={comparar([nombre, precio, disponible])}
      >
        <Campo
          etiqueta="Nombre del plato"
          maxLength={120}
          valor={nombre}
          alCambiar={setNombre}
          error={envio.errores.nombre}
        />
        <Campo
          etiqueta="Precio en dólares"
          ayuda="Los bolívares se calculan solos con la tasa del día."
          inputMode="decimal"
          placeholder="7,50"
          valor={precio}
          alCambiar={setPrecio}
          error={envio.errores.precio_usd}
        />
        <Casilla etiqueta="Disponible hoy" marcada={disponible} alCambiar={setDisponible} />
      </Formulario>
      {plato.id && (
        <Boton variante="peligro" onClick={alQuitar} className="mt-3 w-full sm:w-auto">
          Quitar del menú
        </Boton>
      )}
    </Hoja>
  )
}

/** Menú y precios del local (RF-20). */
export default function MenuDelLocal() {
  const local = useOutletContext()
  const [editado, setEditado] = useState(null)
  const [porQuitar, setPorQuitar] = useState(null)

  return (
    <section className="max-w-2xl">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">Menú y precios</h2>
        <Boton
          area="gestion"
          Icono={IconPlus}
          onClick={() => setEditado(PLATO_NUEVO)}
          className="shrink-0"
        >
          Agregar plato
        </Boton>
      </div>
      {local.productos.length === 0 && (
        <p className="mt-4 rounded-tarjeta bg-superficie px-5 py-6 text-center text-tinta-suave">
          Tu menú está vacío. Agrega tu primer plato.
        </p>
      )}
      <ul className="mt-2 divide-y divide-borde">
        {local.productos.map((plato) => (
          <li key={plato.id} className="flex items-center gap-3 py-3">
            <span className={`min-w-0 grow ${plato.disponible ? '' : 'text-tinta-suave'}`}>
              {plato.nombre}
              {!plato.disponible && <span className="block text-sm">No disponible por ahora</span>}
            </span>
            <span className="shrink-0 text-right">
              <strong className="block font-semibold">{enDolares(plato.precio_usd)}</strong>
              {plato.precio_bs && (
                <span className="text-sm text-tinta-suave">{enBolivares(plato.precio_bs)}</span>
              )}
            </span>
            <button
              type="button"
              aria-label={`Editar ${plato.nombre}`}
              onClick={() => setEditado(plato)}
              className="grid size-11 shrink-0 place-items-center rounded-campo text-gestion hover:bg-gestion-suave"
            >
              <IconPencil size={20} aria-hidden />
            </button>
          </li>
        ))}
      </ul>

      {editado && (
        <FormularioDePlato
          plato={editado}
          restaurante_id={local.id}
          alCerrar={() => setEditado(null)}
          alQuitar={() => {
            setPorQuitar(editado)
            setEditado(null)
          }}
        />
      )}
      {porQuitar && (
        <Confirmar
          titulo="¿Quitar este plato?"
          texto={`«${porQuitar.nombre}» dejará de salir en tu menú. Si solo se acabó por hoy, mejor desmarca «Disponible hoy».`}
          boton="Quitar"
          accion={quitarPlato}
          pedido={{ id: porQuitar.id, restaurante_id: local.id }}
          alCerrar={() => setPorQuitar(null)}
        />
      )}
    </section>
  )
}
