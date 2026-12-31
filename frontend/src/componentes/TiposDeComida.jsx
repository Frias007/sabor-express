import { Link } from 'react-router'
import IconoDeComida from './IconoDeComida.jsx'

/**
 * Los tipos de comida, con su ícono: un toque lleva a los locales que lo venden (RF-02).
 *
 * En el teléfono van de cinco en cinco, para que se vean todos sin deslizar. En la
 * computadora caben en una sola fila.
 */
export default function TiposDeComida({ categorias }) {
  return (
    <nav aria-labelledby="tipos-de-comida" className="mt-5">
      <h2 id="tipos-de-comida" className="mb-2 text-xl font-semibold">
        Tipos de comida
      </h2>
      <ul className="-mx-2 grid grid-cols-5 gap-x-0.5 gap-y-3 lg:mx-0 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
        {categorias.map(({ id, nombre }) => (
          <li key={id}>
            <Link
              to={`/restaurantes?categoria=${id}`}
              className="group flex flex-col items-center gap-1.5 rounded-tarjeta text-center text-xs leading-tight font-medium sm:text-sm"
            >
              <span className="grid size-14 place-items-center rounded-tarjeta bg-marca-suave text-marca group-hover:bg-marca group-hover:text-white">
                <IconoDeComida nombre={nombre} size={28} />
              </span>
              <span className="min-h-[2lh]">{nombre}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
