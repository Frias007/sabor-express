import { useMemo } from 'react'
import Boton from '../../componentes/Boton.jsx'
import { Esperando } from '../../componentes/Datos.jsx'
import TarjetaReceta from '../../componentes/TarjetaReceta.jsx'
import TarjetaRestaurante from '../../componentes/TarjetaRestaurante.jsx'
import Volver from '../../componentes/Volver.jsx'
import { obtenerFavoritos, obtenerRecetasGuardadas } from '../../lib/api.js'
import { useUbicacion } from '../../lib/ubicacion.js'
import { useConsulta } from '../../lib/useConsulta.js'

function Vacio({ texto, a, area, boton }) {
  return (
    <div className="rounded-tarjeta bg-superficie px-5 py-6 text-center">
      <p className="mb-3 text-tinta-suave">{texto}</p>
      <Boton variante="borde" area={area} a={a}>
        {boton}
      </Boton>
    </div>
  )
}

/** Restaurantes favoritos (RF-14) y recetas guardadas (RF-17). */
export default function Guardados() {
  const { punto } = useUbicacion()
  const locales = useConsulta(
    obtenerFavoritos,
    useMemo(() => ({ punto }), [punto]),
  )
  const recetas = useConsulta(obtenerRecetasGuardadas)

  return (
    <>
      <title>Favoritos y recetas guardadas · Sabor Express</title>
      <Volver destino="/cuenta" />
      <h1 className="mt-1 mb-5 text-2xl font-semibold">Favoritos y recetas guardadas</h1>
      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-xl font-semibold">Restaurantes favoritos</h2>
          <Esperando consulta={locales} />
          {locales.datos?.length === 0 && (
            <Vacio
              texto="Toca el corazón de un local para guardarlo aquí."
              a="/restaurantes"
              boton="Buscar restaurantes"
            />
          )}
          <ul className="grid gap-3">
            {locales.datos?.map((restaurante) => (
              <li key={restaurante.id}>
                <TarjetaRestaurante restaurante={restaurante} />
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-3 text-xl font-semibold">Recetas guardadas</h2>
          <Esperando consulta={recetas} />
          {recetas.datos?.length === 0 && (
            <Vacio
              texto="Toca «Guardar» en una receta para tenerla a mano."
              a="/recetas"
              area="recetas"
              boton="Buscar recetas"
            />
          )}
          <ul className="grid gap-3">
            {recetas.datos?.map((receta) => (
              <li key={receta.id}>
                <TarjetaReceta receta={receta} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
