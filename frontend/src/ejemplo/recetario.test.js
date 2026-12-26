import { beforeEach, describe, expect, it } from 'vitest'
import { entrarComoEjemplo } from './cuentas.js'
import { despensa, reponer } from './despensa.js'
import {
  buscarPorIngredientes,
  buscarRecetas,
  cambiarGuardada,
  misRecetasGuardadas,
  obtenerReceta,
  publicarReceta,
  valorarReceta,
} from './recetario.js'

beforeEach(reponer)

const idDe = (nombre) => despensa.ingredientes.find((fila) => fila.nombre === nombre).id
const con = (...nombres) => buscarPorIngredientes({ tengo: nombres.map(idDe) })
const nombres = (recetas) => recetas.map(({ nombre }) => nombre)

const NUEVA = {
  nombre: 'Plátano al horno',
  porciones: 2,
  categorias: [5],
  ingredientes: [{ nombre: 'Plátano', cantidad: '2', unidad: 'unidades' }],
  preparacion: 'Hornea los plátanos.\n\nSirve caliente.',
}

describe('buscar recetas (RF-15)', () => {
  it('busca por nombre y por categoría', () => {
    expect(nombres(buscarRecetas({ texto: 'tortillas' })).toSorted()).toEqual([
      'Tortilla con queso',
      'Tortilla de plátano',
    ])
    expect(nombres(buscarRecetas({ categoria: 3 }))).toEqual(['Sopa de picadillo'])
  })

  it('pone primero las mejor valoradas', () => {
    const notas = buscarRecetas().map(({ valoracion }) => Math.round(valoracion * 10))
    expect(notas).toEqual(notas.toSorted((a, b) => b - a))
  })
})

describe('buscar por ingredientes (RF-16 y RN-07)', () => {
  it('con plátano, huevo y queso salen primero las dos tortillas, completas', () => {
    const recetas = con('Plátano', 'Huevo', 'Queso blanco')
    const completas = recetas.filter(({ faltan }) => faltan.length === 0)
    expect(nombres(completas)).toEqual(['Tortilla con queso', 'Tortilla de plátano'])
    expect(nombres(recetas.slice(0, 2))).toEqual(nombres(completas))
  })

  it('dice qué falta: «Te falta: leche», como en la Figura 17', () => {
    const torta = con('Plátano', 'Huevo', 'Queso blanco').find(({ id }) => id === 7)
    expect(nombres(torta.faltan)).toEqual(['Leche'])
  })

  it('nunca muestra recetas con más de 2 faltantes y va de menos a más', () => {
    const cuantas = con('Harina de trigo', 'Huevo', 'Leche').map(({ faltan }) => faltan.length)
    expect(Math.max(...cuantas)).toBeLessThanOrEqual(2)
    expect(cuantas).toEqual(cuantas.toSorted((a, b) => a - b))
  })

  it('la sal, el agua y el aceite no cuentan', () => {
    const faltantes = con('Plátano').flatMap(({ faltan }) => nombres(faltan))
    for (const basico of ['Sal', 'Agua', 'Aceite']) expect(faltantes).not.toContain(basico)
  })
})

describe('crear, guardar y valorar (RF-17)', () => {
  it('requiere la sesión iniciada', () => {
    expect(() => publicarReceta(NUEVA)).toThrow('Inicia sesión')
    expect(() => cambiarGuardada({ receta_id: 1, guardar: true })).toThrow('Inicia sesión')
    expect(() => valorarReceta({ receta_id: 1, estrellas: 5 })).toThrow('Inicia sesión')
  })

  it('publica la receta y ya sale en las búsquedas', () => {
    entrarComoEjemplo({ id: 2 })
    const { id } = publicarReceta(NUEVA)
    expect(obtenerReceta({ id })).toMatchObject({
      autor: 'María Pérez',
      es_tipica: false,
      receta_origen_id: null,
      preparacion: 'Hornea los plátanos.\nSirve caliente.',
      total_valoraciones: 0,
    })
    expect(nombres(con('Plátano'))[0]).toBe('Plátano al horno')
  })

  it('reusa el ingrediente aunque venga en plural o sin acento', () => {
    entrarComoEjemplo({ id: 2 })
    const antes = despensa.ingredientes.length
    publicarReceta({
      ...NUEVA,
      ingredientes: [
        { nombre: 'platanos', cantidad: '1,5', unidad: 'unidades' },
        { nombre: 'Coco rallado', cantidad: '1', unidad: 'tazas' },
      ],
    })
    expect(despensa.ingredientes).toHaveLength(antes + 1)
    expect(despensa.receta_ingrediente.at(-2).cantidad).toBe('1.50')
  })

  it('dice qué falta por llenar (Figura 10) y no guarda nada a medias', () => {
    entrarComoEjemplo({ id: 2 })
    const antes = despensa.recetas.length
    const vacia = { nombre: '', porciones: 0, categorias: [], ingredientes: [], preparacion: ' ' }
    try {
      publicarReceta(vacia)
    } catch (error) {
      expect(Object.keys(error.campos)).toEqual(Object.keys(vacia))
    }
    const repetido = [...NUEVA.ingredientes, { nombre: 'plátanos', cantidad: '1', unidad: 'kg' }]
    expect(() => publicarReceta({ ...NUEVA, ingredientes: repetido })).toThrow()
    expect(despensa.recetas).toHaveLength(antes)
  })

  it('guarda, quita y valora una sola vez', () => {
    entrarComoEjemplo({ id: 2 })
    cambiarGuardada({ receta_id: 9, guardar: true })
    expect(misRecetasGuardadas().map(({ id }) => id)).toEqual([1, 9])
    cambiarGuardada({ receta_id: 1, guardar: false })
    expect(misRecetasGuardadas().map(({ id }) => id)).toEqual([9])

    valorarReceta({ receta_id: 9, estrellas: 5, comentario: '' })
    expect(obtenerReceta({ id: 9 }).ya_la_valore).toBe(true)
    expect(() => valorarReceta({ receta_id: 9, estrellas: 1 })).toThrow('Ya valoraste')
  })
})

describe('crear mi versión (RF-18)', () => {
  it('RN-05: queda vinculada y la original no cambia', () => {
    entrarComoEjemplo({ id: 2 })
    const antes = structuredClone(obtenerReceta({ id: 1 }))
    const { id } = publicarReceta({ ...NUEVA, receta_origen_id: 1 })

    expect(obtenerReceta({ id }).origen).toMatchObject({ id: 1, nombre: 'Pabellón criollo' })
    const { versiones, ...despues } = obtenerReceta({ id: 1 })
    expect(versiones.map((version) => version.id)).toEqual([id])
    expect(despues).toEqual({ ...antes, versiones: undefined })
  })
})
