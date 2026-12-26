import { useMemo } from 'react'
import Boton from '../../componentes/Boton.jsx'
import { Cargando } from '../../componentes/Datos.jsx'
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
  const { datos: restaurantes, cargando } = useConsulta(
    obtenerFavoritos,
    useMemo(() => ({ punto }), [punto]),
  )
  const { datos: recetas } = useConsulta(obtenerRecetasGuardadas)

  return (
    <>
      <title>Favoritos y recetas guardadas · Sabor Express</title>
      <Volver destino="/cuenta" />
      <h1 className="mt-1 mb-5 text-2xl font-semibold">Favoritos y recetas guardadas</h1>
      {cargando && <Cargando />}
      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-xl font-semibold">Restaurantes favoritos</h2>
          {restaurantes?.length === 0 && (
            <Vacio
              texto="Toca el corazón de un local para guardarlo aquí."
              a="/restaurantes"
              boton="Buscar restaurantes"
            />
          )}
          <ul className="grid gap-3">
            {restaurantes?.map((restaurante) => (
              <li key={restaurante.id}>
                <TarjetaRestaurante restaurante={restaurante} />
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-3 text-xl font-semibold">Recetas guardadas</h2>
          {recetas?.length === 0 && (
            <Vacio
              texto="Toca «Guardar» en una receta para tenerla a mano."
              a="/recetas"
              area="recetas"
              boton="Buscar recetas"
            />
          )}
          <ul className="grid gap-3">
            {recetas?.map((receta) => (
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
