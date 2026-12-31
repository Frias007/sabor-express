import { IconArrowDown, IconArrowUp, IconCamera, IconTrash } from '@tabler/icons-react'
import { useState } from 'react'
import Aviso from '../../componentes/Aviso.jsx'
import Confirmar from '../../componentes/Confirmar.jsx'
import { ordenarFotos, quitarFoto, subirFoto } from '../../lib/api.js'
import { FORMATOS, FOTOS_POR_LOCAL, prepararFoto } from '../../lib/fotos.js'
import { useEnvio } from '../../lib/useEnvio.js'

function BotonDeFoto({ nombre, Icono, ...resto }) {
  return (
    <button
      type="button"
      aria-label={nombre}
      className="grid size-11 place-items-center rounded-campo text-tinta-suave hover:bg-superficie hover:text-tinta disabled:opacity-40"
      {...resto}
    >
      <Icono size={20} aria-hidden />
    </button>
  )
}

/** Agregar, ordenar y quitar fotos (RF-20). La primera es la que sale en las búsquedas. */
export default function FotosDelLocal({ local }) {
  const subida = useEnvio(subirFoto)
  const orden = useEnvio(ordenarFotos)
  const [aviso, setAviso] = useState(null)
  const [avance, setAvance] = useState(null)
  const [porQuitar, setPorQuitar] = useState(null)
  const { fotos } = local
  const libres = FOTOS_POR_LOCAL - fotos.length
  const ocupado = avance !== null || orden.enviando
  const error = subida.errores.foto ?? subida.error ?? orden.error ?? aviso

  const mover = (desde, hasta) => {
    setAviso(null)
    const ids = fotos.map(({ id }) => id)
    orden.enviar({
      restaurante_id: local.id,
      fotos: ids.toSpliced(desde, 1).toSpliced(hasta, 0, ids[desde]),
    })
  }

  // Van de una en una: si la tercera falla, las dos primeras ya quedaron guardadas.
  const agregar = async (evento) => {
    const elegidas = [...evento.target.files]
    evento.target.value = ''
    if (elegidas.length === 0) return
    const archivos = elegidas.slice(0, libres)
    setAviso(
      elegidas.length > libres
        ? `Solo caben ${FOTOS_POR_LOCAL} fotos: subimos las primeras que elegiste.`
        : null,
    )
    for (const [posicion, archivo] of archivos.entries()) {
      setAvance(`Subiendo foto ${posicion + 1} de ${archivos.length}…`)
      let foto
      try {
        foto = await prepararFoto(archivo)
      } catch {
        setAviso('No pudimos abrir una de las fotos. Prueba con otra, en formato JPG o PNG.')
        continue
      }
      const { ok } = await subida.enviar({ restaurante_id: local.id, foto })
      if (!ok) break
    }
    setAvance(null)
  }

  return (
    <section className="max-w-2xl">
      <h2 className="text-xl font-semibold">Fotos</h2>
      <p className="mt-1 mb-3 text-sm text-tinta-suave">
        La primera es la que se ve en las búsquedas. Puedes tener hasta {FOTOS_POR_LOCAL}.
      </p>
      <ol className="grid gap-2">
        {fotos.map((foto, posicion) => (
          <li
            key={foto.id}
            className="flex items-center gap-3 rounded-tarjeta border border-borde p-2"
          >
            <img
              src={foto.url}
              alt={`Foto ${posicion + 1} de ${local.nombre}`}
              className="h-16 w-20 shrink-0 rounded-campo object-cover"
            />
            <span className="grow text-sm font-medium">
              {posicion === 0 ? 'Principal' : `Foto ${posicion + 1}`}
            </span>
            <div className="flex">
              <BotonDeFoto
                nombre={`Subir la foto ${posicion + 1}`}
                Icono={IconArrowUp}
                disabled={ocupado || posicion === 0}
                onClick={() => mover(posicion, posicion - 1)}
              />
              <BotonDeFoto
                nombre={`Bajar la foto ${posicion + 1}`}
                Icono={IconArrowDown}
                disabled={ocupado || posicion === fotos.length - 1}
                onClick={() => mover(posicion, posicion + 1)}
              />
              <BotonDeFoto
                nombre={`Quitar la foto ${posicion + 1}`}
                Icono={IconTrash}
                disabled={ocupado}
                onClick={() => setPorQuitar(foto)}
              />
            </div>
          </li>
        ))}
      </ol>
      {error && (
        <Aviso tipo="error" className="mt-3">
          {error}
        </Aviso>
      )}
      {libres > 0 && (
        <label
          className={`mt-3 inline-flex min-h-12 items-center gap-2 rounded-campo border border-borde-campo bg-white px-4 font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-cuenta ${ocupado ? 'opacity-60' : 'cursor-pointer hover:bg-superficie'}`}
        >
          <IconCamera size={20} aria-hidden />
          <span role="status">{avance ?? 'Agregar fotos'}</span>
          <input
            type="file"
            aria-label="Agregar fotos"
            accept={FORMATOS}
            multiple
            disabled={ocupado}
            onChange={agregar}
            className="sr-only"
          />
        </label>
      )}

      {porQuitar && (
        <Confirmar
          titulo="¿Quitar esta foto?"
          texto="Se borra de tu local y no se puede recuperar."
          boton="Quitar"
          accion={quitarFoto}
          pedido={{ restaurante_id: local.id, id: porQuitar.id }}
          alCerrar={() => setPorQuitar(null)}
        />
      )}
    </section>
  )
}
