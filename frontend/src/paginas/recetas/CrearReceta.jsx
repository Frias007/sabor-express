import { useMemo } from 'react'
import { useParams } from 'react-router'
import { Esperando } from '../../componentes/Datos.jsx'
import Volver from '../../componentes/Volver.jsx'
import { obtenerReceta } from '../../lib/api.js'
import { useConsulta } from '../../lib/useConsulta.js'
import NoEncontrada from '../NoEncontrada.jsx'
import FormularioDeReceta from './FormularioDeReceta.jsx'

/** Receta nueva, con el formulario en blanco (RF-17). */
export function CrearReceta() {
  return (
    <>
      <title>Crear receta · Sabor Express</title>
      <Volver destino="/recetas" />
      <h1 className="mt-1 mb-4 text-2xl font-semibold">Crear receta</h1>
      <FormularioDeReceta />
    </>
  )
}

/** Crear mi versión: una copia editable de otra receta (RF-18, RN-05, Figura 10). */
export function CrearMiVersion() {
  const id = Number(useParams().id)
  const consulta = useConsulta(
    obtenerReceta,
    useMemo(() => ({ id }), [id]),
  )

  if (consulta.error?.estado === 404) {
    return (
      <NoEncontrada
        titulo="No conseguimos esta receta"
        destino="/recetas"
        boton="Ver recetas"
        area="recetas"
      />
    )
  }
  const original = consulta.datos?.id === id ? consulta.datos : null
  if (!original) return <Esperando consulta={{ ...consulta, cargando: !consulta.error }} />

  return (
    <>
      <title>Crear mi versión · Sabor Express</title>
      <Volver destino={`/recetas/${id}`} />
      <h1 className="mt-1 text-2xl font-semibold">Crear mi versión</h1>
      <p className="mt-1 mb-4 max-w-2xl text-tinta-suave">
        Esta es una copia de «{original.nombre}», de {original.autor}. Cambia lo que quieras: la
        original se queda igual.
      </p>
      <FormularioDeReceta key={id} original={original} />
    </>
  )
}
