import { useMemo } from 'react'
import { Outlet, useMatch, useParams } from 'react-router'
import BotonGuardar from '../../componentes/BotonGuardar.jsx'
import BotonIr from '../../componentes/BotonIr.jsx'
import {
  Distancia,
  Esperando,
  EstadoDelLocal,
  Etiqueta,
  EtiquetaEjemplo,
  Valoracion,
} from '../../componentes/Datos.jsx'
import Pestanas from '../../componentes/Pestanas.jsx'
import Volver from '../../componentes/Volver.jsx'
import { cambiarFavorito, obtenerRestaurante } from '../../lib/api.js'
import { useUbicacion } from '../../lib/ubicacion.js'
import { useConsulta } from '../../lib/useConsulta.js'
import NoEncontrada from '../NoEncontrada.jsx'

const PANTALLAS = [
  { ruta: '.', nombre: 'Perfil' },
  { ruta: 'menu', nombre: 'Menú' },
  { ruta: 'resenas', nombre: 'Reseñas' },
  { ruta: 'como-llegar', nombre: 'Cómo llegar' },
]

/**
 * Encabezado que comparten las cuatro pantallas de un restaurante. Debajo se
 * muestra la que indique la dirección: perfil, menú, reseñas o cómo llegar.
 */
export default function Restaurante() {
  const id = Number(useParams().id)
  const { punto } = useUbicacion()
  const consulta = useConsulta(
    obtenerRestaurante,
    useMemo(() => ({ id, punto }), [id, punto]),
  )
  const enComoLlegar = useMatch('/restaurantes/:id/como-llegar')

  if (consulta.error?.estado === 404) {
    return (
      <NoEncontrada
        titulo="No conseguimos este local"
        texto="Puede que ya no esté en Sabor Express."
      />
    )
  }

  // Al pasar de un local a otro, no se muestra el anterior mientras llega el nuevo.
  const restaurante = consulta.datos?.id === id ? consulta.datos : null
  if (!restaurante) return <Esperando consulta={{ ...consulta, cargando: !consulta.error }} />

  const { nombre, categorias, horario_ahora, distancia_km, ofrece_delivery, es_ejemplo } =
    restaurante

  return (
    <article>
      <title>{`${nombre} · Sabor Express`}</title>
      <div className="flex justify-between gap-4">
        <Volver destino="/restaurantes" />
        <BotonGuardar
          tipo="favorito"
          guardado={restaurante.es_favorito}
          accion={cambiarFavorito}
          pedido={{ restaurante_id: id }}
        />
      </div>

      <header className="mt-1 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <div className="grid gap-2">
          <h1 className="text-2xl font-semibold">{nombre}</h1>
          <div className="flex flex-wrap gap-2">
            {categorias.map((categoria) => (
              <Etiqueta key={categoria.id}>{categoria.nombre}</Etiqueta>
            ))}
            {ofrece_delivery && <Etiqueta>Delivery</Etiqueta>}
            {es_ejemplo && <EtiquetaEjemplo />}
          </div>
          <Valoracion restaurante={restaurante} />
          <EstadoDelLocal horario={horario_ahora} />
        </div>
        <div className="flex items-center justify-between gap-4 rounded-tarjeta bg-superficie p-3 pl-4">
          <Distancia km={distancia_km} />
          {!enComoLlegar && <BotonIr restaurante={restaurante} className="min-w-24" />}
        </div>
      </header>

      <Pestanas etiqueta={`Información de ${nombre}`} opciones={PANTALLAS} />

      <Outlet context={restaurante} />
    </article>
  )
}
