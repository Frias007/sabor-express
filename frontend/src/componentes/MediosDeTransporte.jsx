import { IconCar, IconExternalLink, IconMotorbike, IconWalk } from '@tabler/icons-react'
import { enlaceDeRuta, MEDIOS } from '../lib/googleMaps.js'

const ICONOS = { carro: IconCar, moto: IconMotorbike, pie: IconWalk }

/** Carro, moto o a pie: cada opción abre la ruta en Google Maps (RF-09). */
export default function MediosDeTransporte({ ubicacion, alElegir }) {
  return (
    <>
      <ul className="grid gap-3">
        {MEDIOS.map(({ id, nombre, modo }) => {
          const Icono = ICONOS[id]
          return (
            <li key={id}>
              <a
                href={enlaceDeRuta(ubicacion, modo)}
                target="_blank"
                rel="noreferrer"
                onClick={alElegir}
                className="flex min-h-14 items-center gap-4 rounded-campo border border-borde px-4 font-medium hover:border-marca hover:bg-marca-suave"
              >
                <Icono size={26} className="text-marca" aria-hidden />
                <span className="grow">{nombre}</span>
                <IconExternalLink size={18} className="text-tinta-suave" aria-hidden />
              </a>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-sm text-tinta-suave">
        La ruta se abre en Google Maps. En moto te mostramos la misma ruta que en carro.
      </p>
    </>
  )
}
