import { IconCheck } from '@tabler/icons-react'
import { useState } from 'react'
import { obtenerRegiones } from '../lib/api.js'
import { useEstadoDe } from '../lib/estados.js'
import { guardarRegionElegida, regionDelVisitante, regionElegida } from '../lib/region.js'
import { useSesion } from '../lib/sesion.js'
import { useUbicacion } from '../lib/ubicacion.js'
import { useConsulta } from '../lib/useConsulta.js'
import { Esperando } from './Datos.jsx'
import Hoja from './Hoja.jsx'

function Titulo({ children }) {
  return (
    <>
      <h1 className="min-h-9 text-3xl font-bold">{children}</h1>
      <p className="mt-1">¿Qué se te antoja hoy en Barinas?</p>
    </>
  )
}

function ElegirEstado({ consulta, actual, alElegir, alCerrar }) {
  return (
    <Hoja titulo="¿De qué estado eres?" alCerrar={alCerrar}>
      <p className="mb-2 text-sm text-tinta-suave">
        Es solo para saludarte. Por ahora tenemos estos saludos.
      </p>
      <Esperando consulta={consulta} />
      <ul className="divide-y divide-borde">
        {consulta.datos?.map((region) => (
          <li key={region.id}>
            <button
              type="button"
              aria-pressed={region.id === actual.id}
              onClick={() => alElegir(region)}
              className="flex min-h-11 w-full items-center justify-between gap-4 py-2 text-left hover:bg-superficie"
            >
              <span>
                <span className="block font-medium">{region.estado}</span>
                <span className="block text-sm text-tinta-suave">{region.saludo}</span>
              </span>
              {region.id === actual.id && (
                <IconCheck size={20} className="shrink-0 text-marca" aria-hidden />
              )}
            </button>
          </li>
        ))}
      </ul>
    </Hoja>
  )
}

function SaludoDelVisitante() {
  const { punto, esPropia } = useUbicacion()
  const [elegida, setElegida] = useState(regionElegida)
  const [eligiendo, setEligiendo] = useState(false)
  const consulta = useConsulta(obtenerRegiones)
  // Si ya eligió, no hace falta mirar dónde está.
  const estado = useEstadoDe(esPropia && !elegida ? punto : null)
  const region = regionDelVisitante({ regiones: consulta.datos, elegida, estado })

  const elegir = (nueva) => {
    guardarRegionElegida(nueva)
    setElegida(nueva)
    setEligiendo(false)
  }

  return (
    <>
      <Titulo>{region.saludo}</Titulo>
      <button
        type="button"
        onClick={() => setEligiendo(true)}
        className="-mb-3 min-h-11 text-left text-sm underline underline-offset-4"
      >
        ¿No eres de {region.estado}? Elige tu estado
      </button>
      {eligiendo && (
        <ElegirEstado
          consulta={consulta}
          actual={region}
          alElegir={elegir}
          alCerrar={() => setEligiendo(false)}
        />
      )}
    </>
  )
}

/**
 * El saludo regional del Inicio (RF-25). Con cuenta, el del estado que eligió al
 * registrarse. Sin cuenta, el que diga «regionDelVisitante».
 */
export default function Saludo() {
  const { usuario } = useSesion()
  return usuario ? <Titulo>{usuario.region.saludo}</Titulo> : <SaludoDelVisitante />
}
