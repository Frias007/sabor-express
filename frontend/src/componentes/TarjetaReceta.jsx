import {
  IconCake,
  IconCheese,
  IconCircleCheckFilled,
  IconEggFried,
  IconMeat,
  IconShoppingCart,
  IconSoup,
  IconToolsKitchen2,
} from '@tabler/icons-react'
import { Link } from 'react-router'
import { enLista } from '../lib/formatos.js'
import { EtiquetaTipica, ValoracionDeReceta } from './DatosDeReceta.jsx'

const ICONOS = {
  Desayunos: IconEggFried,
  'Platos fuertes': IconMeat,
  Sopas: IconSoup,
  'Para picar': IconCheese,
  Dulces: IconCake,
}

/** «¡Puedes prepararla!» o «Te falta: leche», como en la Figura 17. */
function LoQueFalta({ faltan }) {
  if (faltan.length === 0) {
    return (
      <p className="flex items-start gap-1.5 font-semibold text-recetas">
        <IconCircleCheckFilled size={18} className="mt-px shrink-0" aria-hidden />
        ¡Puedes prepararla!
      </p>
    )
  }
  return (
    <p className="flex items-start gap-1.5">
      <IconShoppingCart size={18} className="mt-px shrink-0 text-tinta-suave" aria-hidden />
      <span>
        <strong className="font-semibold">{faltan.length === 1 ? 'Te falta' : 'Te faltan'}:</strong>{' '}
        {enLista(faltan.map(({ nombre }) => nombre.toLowerCase()))}
      </span>
    </p>
  )
}

/** Tarjeta de una receta. Toda la tarjeta lleva al detalle. */
export default function TarjetaReceta({ receta, busqueda = '' }) {
  const { id, nombre, autor, categorias, es_tipica, faltan } = receta
  const Icono = ICONOS[categorias[0]?.nombre] ?? IconToolsKitchen2

  return (
    <article className="relative flex h-full gap-4 rounded-tarjeta border border-borde bg-white p-4 shadow-tarjeta hover:border-recetas">
      <span className="grid size-16 shrink-0 place-items-center rounded-campo bg-recetas-suave text-recetas">
        <Icono size={34} stroke={1.75} aria-hidden />
      </span>
      <div className="grid min-w-0 grow content-start gap-1 text-sm">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base leading-snug font-semibold">
            <Link to={`/recetas/${id}${busqueda}`} className="after:absolute after:inset-0">
              {nombre}
            </Link>
          </h3>
          {es_tipica && <EtiquetaTipica />}
        </div>
        <p className="text-tinta-suave">
          {categorias.map((categoria) => categoria.nombre).join(' · ')} · de {autor}
        </p>
        <ValoracionDeReceta receta={receta} />
        {faltan && <LoQueFalta faltan={faltan} />}
      </div>
    </article>
  )
}
