import { IconPencil, IconPlus } from '@tabler/icons-react'
import { useState } from 'react'
import Aviso from '../../componentes/Aviso.jsx'
import Boton from '../../componentes/Boton.jsx'
import { Campo, Casilla } from '../../componentes/Campo.jsx'
import { Esperando } from '../../componentes/Datos.jsx'
import Formulario from '../../componentes/Formulario.jsx'
import Hoja from '../../componentes/Hoja.jsx'
import {
  guardarCategoria,
  guardarRegion,
  marcarTipica,
  obtenerCategoriasConUso,
  obtenerRecetasParaMarcar,
  obtenerRegiones,
  obtenerTasas,
  quitarCategoria,
  registrarTasa,
} from '../../lib/api.js'
import { contar, enBolivares, enFecha, enTasa, hoyEnVenezuela } from '../../lib/formatos.js'
import { useConsulta } from '../../lib/useConsulta.js'
import { useEnvio } from '../../lib/useEnvio.js'
import { useGuardado } from '../../lib/useGuardado.js'

function Tarjeta({ titulo, texto, boton, children }) {
  return (
    <section className="rounded-tarjeta border border-borde p-4 shadow-tarjeta md:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{titulo}</h2>
        {boton}
      </div>
      {texto && <p className="mt-1 text-sm text-tinta-suave">{texto}</p>}
      <div className="mt-3">{children}</div>
    </section>
  )
}

function BotonAgregar({ nombre, onClick }) {
  return (
    <Boton
      area="gestion"
      variante="texto"
      Icono={IconPlus}
      aria-label={nombre}
      onClick={onClick}
      className="-mr-2"
    >
      Agregar
    </Boton>
  )
}

function BotonEditar({ nombre, onClick }) {
  return (
    <button
      type="button"
      aria-label={`Editar ${nombre}`}
      onClick={onClick}
      className="grid size-11 shrink-0 place-items-center rounded-campo text-gestion hover:bg-gestion-suave"
    >
      <IconPencil size={20} aria-hidden />
    </button>
  )
}

/** Formulario corto en una hoja. «campos» es [{ nombre, etiqueta, … }]. */
function HojaDeCampos({ titulo, campos, inicial, accion, alCerrar, children }) {
  const envio = useEnvio(accion)
  const [datos, setDatos] = useState(inicial)
  const { comparar } = useGuardado(inicial, Boolean(inicial.id))
  const guardar = async () => {
    const { ok } = await envio.enviar(datos)
    if (ok) alCerrar()
  }
  return (
    <Hoja titulo={titulo} alCerrar={alCerrar}>
      <Formulario
        envio={envio}
        alEnviar={guardar}
        boton="Guardar"
        area="gestion"
        guardado={comparar(datos)}
      >
        {campos.map(({ nombre, ...campo }) => (
          <Campo
            key={nombre}
            {...campo}
            valor={datos[nombre] ?? ''}
            alCambiar={(valor) => setDatos({ ...datos, [nombre]: valor })}
            error={envio.errores[nombre]}
          />
        ))}
      </Formulario>
      {children}
    </Hoja>
  )
}

/** Tasa del día: con ella se calculan los precios en bolívares (RF-06). */
function TasaDelDia() {
  const envio = useEnvio(registrarTasa)
  const [valor, setValor] = useState('')
  const [guardada, setGuardada] = useState(false)
  const consulta = useConsulta(obtenerTasas)

  const tasas = consulta.datos ?? []
  const registrar = async () => {
    setGuardada(false)
    const { ok } = await envio.enviar({ valor_bs: valor })
    if (ok) setValor('')
    setGuardada(ok)
  }

  return (
    <Tarjeta
      titulo="Tasa del día"
      texto="Cada día se busca sola la tasa oficial del BCV. Si registras una a mano, hoy se usa esa."
    >
      <Esperando consulta={consulta} />
      {tasas.length > 0 && (
        <p className="mb-4 rounded-campo bg-gestion-suave px-4 py-3">
          Vigente: <strong className="font-semibold">{enBolivares(tasas[0].valor_bs)}</strong> por
          dólar
          <span className="block text-sm text-tinta-suave">{enTasa(tasas[0])}</span>
        </p>
      )}
      <Formulario
        envio={envio}
        alEnviar={registrar}
        boton="Registrar tasa de hoy"
        area="gestion"
        // El campo empieza vacío: escribir algo es el cambio. «Guardado» es si ya hay una de hoy
        // escrita a mano; la automática no la guardó el administrador.
        guardado={{
          hayCambios: valor.trim() !== '',
          existe: tasas[0]?.fecha === hoyEnVenezuela() && tasas[0].origen !== 'BCV',
        }}
      >
        <Campo
          etiqueta="Bolívares por un dólar"
          inputMode="decimal"
          placeholder="512,35"
          valor={valor}
          alCambiar={setValor}
          error={envio.errores.valor_bs}
        />
      </Formulario>
      {guardada && valor === '' && <Aviso className="mt-3">Listo, los precios en bolívares ya cambiaron.</Aviso>}
      <h3 className="mt-5 mb-1 font-semibold">Últimas tasas</h3>
      <ul className="divide-y divide-borde text-sm">
        {tasas.slice(0, 5).map((tasa) => (
          <li key={tasa.fecha} className="flex justify-between gap-4 py-2">
            <span>
              {enFecha(tasa.fecha)}
              <span className="block text-tinta-suave">
                {tasa.origen === 'BCV' ? 'BCV automática' : `Manual · ${tasa.persona}`}
              </span>
            </span>
            <span className="shrink-0 font-medium">{enBolivares(tasa.valor_bs)}</span>
          </li>
        ))}
      </ul>
    </Tarjeta>
  )
}

const LISTAS = [
  { lista: 'restaurantes', titulo: 'Categorías de restaurantes', uso: ['local', 'locales'] },
  { lista: 'recetas', titulo: 'Categorías de recetas', uso: ['receta', 'recetas'] },
]

function Categorias({ lista, titulo, uso, categorias }) {
  const [editada, setEditada] = useState(null)
  const quitar = useEnvio(quitarCategoria)
  return (
    <Tarjeta
      titulo={titulo}
      boton={
        <BotonAgregar
          nombre={`Agregar a ${titulo.toLowerCase()}`}
          onClick={() => setEditada({ lista, nombre: '' })}
        />
      }
    >
      <ul className="divide-y divide-borde">
        {categorias.map(({ id, nombre, usos }) => (
          <li key={id} className="flex items-center justify-between gap-3 py-1">
            <span>
              {nombre} <span className="text-sm text-tinta-suave">· {contar(usos, ...uso)}</span>
            </span>
            <BotonEditar nombre={nombre} onClick={() => setEditada({ lista, id, nombre, usos })} />
          </li>
        ))}
      </ul>
      {editada && (
        <HojaDeCampos
          titulo={editada.id ? 'Editar categoría' : 'Nueva categoría'}
          campos={[{ nombre: 'nombre', etiqueta: 'Nombre', maxLength: 60 }]}
          inicial={editada}
          accion={guardarCategoria}
          alCerrar={() => setEditada(null)}
        >
          {editada.id && (
            <div className="mt-3">
              {quitar.error && (
                <Aviso tipo="error" className="mb-3">
                  {quitar.error}
                </Aviso>
              )}
              <Boton
                variante="peligro"
                disabled={editada.usos > 0 || quitar.enviando}
                onClick={async () => {
                  const { ok } = await quitar.enviar({ lista, id: editada.id })
                  if (ok) setEditada(null)
                }}
              >
                Quitar categoría
              </Boton>
              {editada.usos > 0 && (
                <p className="mt-2 text-sm text-tinta-suave">
                  No se puede quitar mientras la usen {contar(editada.usos, ...uso)}.
                </p>
              )}
            </div>
          )}
        </HojaDeCampos>
      )}
    </Tarjeta>
  )
}

function RecetasTipicas() {
  const consulta = useConsulta(obtenerRecetasParaMarcar)
  const { enviar, error } = useEnvio(marcarTipica)
  // Lo que se acaba de marcar se ve enseguida, sin esperar la respuesta de Django.
  const [marcadas, setMarcadas] = useState({})

  const marcar = async (id, es_tipica) => {
    setMarcadas((antes) => ({ ...antes, [id]: es_tipica }))
    const { ok } = await enviar({ id, es_tipica })
    if (!ok) setMarcadas((antes) => ({ ...antes, [id]: !es_tipica }))
  }

  return (
    <Tarjeta
      titulo="Recetas típicas"
      texto="Marca las tradicionales: llevan la etiqueta «Típica»."
      boton={
        <Boton
          area="gestion"
          variante="texto"
          Icono={IconPlus}
          a="/recetas/nueva"
          className="-mr-2"
        >
          Crear
        </Boton>
      }
    >
      <Esperando consulta={consulta} />
      {error && <Aviso tipo="error">{error}</Aviso>}
      <ul>
        {consulta.datos?.map(({ id, nombre, autor, es_tipica }) => (
          <li key={id}>
            <Casilla
              etiqueta={
                <span>
                  {nombre} <span className="text-sm text-tinta-suave">· de {autor}</span>
                </span>
              }
              marcada={marcadas[id] ?? es_tipica}
              alCambiar={(marcada) => marcar(id, marcada)}
            />
          </li>
        ))}
      </ul>
    </Tarjeta>
  )
}

function Saludos() {
  const consulta = useConsulta(obtenerRegiones)
  const [editada, setEditada] = useState(null)
  return (
    <Tarjeta
      titulo="Saludos regionales"
      texto="Cada persona ve el saludo de su estado."
      boton={
        <BotonAgregar
          nombre="Agregar un estado"
          onClick={() => setEditada({ estado: '', saludo: '' })}
        />
      }
    >
      <Esperando consulta={consulta} />
      <ul className="divide-y divide-borde">
        {consulta.datos?.map((region) => (
          <li key={region.id} className="flex items-center justify-between gap-3 py-1">
            <span>
              <strong className="font-semibold">{region.estado}</strong>
              <span className="block text-sm text-tinta-suave">{region.saludo}</span>
            </span>
            <BotonEditar
              nombre={`el saludo de ${region.estado}`}
              onClick={() => setEditada(region)}
            />
          </li>
        ))}
      </ul>
      {editada && (
        <HojaDeCampos
          titulo={editada.id ? 'Editar saludo' : 'Agregar estado'}
          campos={[
            { nombre: 'estado', etiqueta: 'Estado', maxLength: 50 },
            {
              nombre: 'saludo',
              etiqueta: 'Saludo',
              maxLength: 100,
              placeholder: '¡Épale, llanero!',
            },
          ]}
          inicial={editada}
          accion={guardarRegion}
          alCerrar={() => setEditada(null)}
        />
      )}
    </Tarjeta>
  )
}

/** Gestionar contenido: tasa, categorías, recetas típicas y saludos (RF-24). */
export default function GestionarContenido() {
  const consulta = useConsulta(obtenerCategoriasConUso)
  const { datos: categorias } = consulta
  if (!categorias) return <Esperando consulta={consulta} />

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <div className="grid gap-4">
        <TasaDelDia />
        <Saludos />
      </div>
      <div className="grid gap-4">
        {LISTAS.map((datos) => (
          <Categorias key={datos.lista} {...datos} categorias={categorias[datos.lista]} />
        ))}
        <RecetasTipicas />
      </div>
    </div>
  )
}
