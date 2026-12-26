import { useOutletContext } from 'react-router'
import AvisoUbicacion from '../../componentes/AvisoUbicacion.jsx'
import MediosDeTransporte from '../../componentes/MediosDeTransporte.jsx'
import { useUbicacion } from '../../lib/ubicacion.js'
import Mapa from './Mapa.jsx'

/** Cómo llegar: mapa, distancia y medio de transporte (RF-08 y RF-09). */
export default function ComoLlegar() {
  const { nombre, direccion, ubicacion } = useOutletContext()
  const { punto, esPropia } = useUbicacion()

  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:gap-10">
      <div className="grid content-start gap-3">
        <h2 className="text-xl font-semibold">{direccion}</h2>
        <Mapa local={ubicacion} nombre={nombre} persona={esPropia ? punto : null} />
        <AvisoUbicacion />
      </div>
      <div>
        <h2 className="mb-3 text-xl font-semibold">¿Cómo vas?</h2>
        <MediosDeTransporte ubicacion={ubicacion} />
      </div>
    </section>
  )
}
