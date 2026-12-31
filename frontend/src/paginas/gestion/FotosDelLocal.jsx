import { IconArrowDown, IconArrowUp, IconCamera, IconTrash } from '@tabler/icons-react'
import { useState } from 'react'
import Aviso from '../../componentes/Aviso.jsx'
import { guardarFotos } from '../../lib/apiDeGestion.js'
import { prepararFoto } from '../../lib/fotos.js'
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
  const envio = useEnvio(guardarFotos)
  const [error, setError] = useState(null)
  const urls = local.fotos.map(({ url }) => url)
  const guardar = (nuevas) => envio.enviar({ restaurante_id: local.id, urls: nuevas })

  const mover = (desde, hasta) => {
    const nuevas = urls.toSpliced(desde, 1)
    guardar(nuevas.toSpliced(hasta, 0, urls[desde]))
  }

  const agregar = async (evento) => {
    const archivos = [...evento.target.files]
    evento.target.value = ''
    setError(null)
    try {
      await guardar([...urls, ...(await Promise.all(archivos.map(prepararFoto)))])
    } catch {
      setError('No pudimos abrir esa foto. Prueba con otra, en formato JPG o PNG.')
    }
  }

  return (
    <section className="max-w-2xl">
      <h2 className="text-xl font-semibold">Fotos</h2>
      <p className="mt-1 mb-3 text-sm text-tinta-suave">
        La primera es la que se ve en las búsquedas. En el prototipo tus fotos no salen de tu
        teléfono.
      </p>
      <ol className="grid gap-2">
        {urls.map((url, posicion) => (
          <li
            key={posicion}
            className="flex items-center gap-3 rounded-tarjeta border border-borde p-2"
          >
            <img
              src={url}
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
                disabled={posicion === 0}
                onClick={() => mover(posicion, posicion - 1)}
              />
              <BotonDeFoto
                nombre={`Bajar la foto ${posicion + 1}`}
                Icono={IconArrowDown}
                disabled={posicion === urls.length - 1}
                onClick={() => mover(posicion, posicion + 1)}
              />
              <BotonDeFoto
                nombre={`Quitar la foto ${posicion + 1}`}
                Icono={IconTrash}
                onClick={() => guardar(urls.toSpliced(posicion, 1))}
              />
            </div>
          </li>
        ))}
      </ol>
      {(error ?? envio.error) && (
        <Aviso tipo="error" className="mt-3">
          {error ?? envio.error}
        </Aviso>
      )}
      <label className="mt-3 inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-campo border border-borde-campo bg-white px-4 font-medium hover:bg-superficie has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-cuenta">
        <IconCamera size={20} aria-hidden />
        Agregar fotos
        <input type="file" accept="image/*" multiple onChange={agregar} className="sr-only" />
      </label>
    </section>
  )
}
