import { lazy, Suspense } from 'react'
import { useOutletContext } from 'react-router'
import AvisoUbicacion from '../../componentes/AvisoUbicacion.jsx'
import MediosDeTransporte from '../../componentes/MediosDeTransporte.jsx'
import { useUbicacion } from '../../lib/ubicacion.js'
import ConfirmarVisita from './ConfirmarVisita.jsx'

// El mapa pesa bastante: se descarga solo al abrir esta pantalla.
const Mapa = lazy(() => import('./Mapa.jsx'))

/** Cómo llegar: mapa, medio de transporte y confirmar la visita (RF-08, RF-09 y RF-11). */
export default function ComoLlegar() {
  const restaurante = useOutletContext()
  const { nombre, direccion, ubicacion } = restaurante
  const { punto, esPropia } = useUbicacion()

  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:gap-10">
      <div className="grid content-start gap-3">
        <h2 className="text-xl font-semibold">{direccion}</h2>
        <Suspense
          fallback={<div className="h-64 rounded-tarjeta bg-superficie sm:h-80 lg:h-[26rem]" />}
        >
          <Mapa local={ubicacion} nombre={nombre} persona={esPropia ? punto : null} />
        </Suspense>
        <AvisoUbicacion />
      </div>
      <div className="grid content-start gap-6">
        <div>
          <h2 className="mb-3 text-xl font-semibold">¿Cómo vas?</h2>
          <MediosDeTransporte ubicacion={ubicacion} />
        </div>
        <ConfirmarVisita restaurante={restaurante} />
      </div>
    </section>
  )
}
