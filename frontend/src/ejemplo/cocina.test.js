import { describe, expect, it } from 'vitest'
import { CENTRO_DE_BARINAS as punto } from '../lib/ubicacion.js'
import {
  buscarRestaurantes,
  obtenerRegion,
  obtenerRestaurante,
  resenasDe,
  tasaVigente,
  topDeLugares,
} from './cocina.js'
import { ordenar } from './busqueda.js'
import { distanciaEnKm } from './distancia.js'
import { calcularValoracion, contarEstrellas } from './valoracion.js'

const VIERNES_7PM = new Date('2026-12-25T19:00:00-04:00')
const buscar = (filtros) => buscarRestaurantes({ punto, ...filtros }, VIERNES_7PM)
const nombres = (filtros) => buscar(filtros).map(({ nombre }) => nombre)

describe('búsqueda (RF-01)', () => {
  it('encuentra por tipo de comida, nombre y plato', () => {
    expect(nombres({ texto: 'pizza' })).toEqual(['Pizzería La Llanera', 'Pizzas Doña Luna'])
    expect(nombres({ texto: 'samán' })).toEqual(['Arepera El Samán'])
    expect(buscar({ texto: 'pabellon' })[0].plato_encontrado.nombre).toBe('Pabellón criollo')
  })

  it('no distingue acentos, mayúsculas ni plurales', () => {
    expect(nombres({ texto: 'PIZZAS' })).toEqual(nombres({ texto: 'pizza' }))
    expect(nombres({ texto: 'Pabellón' })).toEqual(nombres({ texto: 'pabellon' }))
  })

  it('no ofrece un plato que no está disponible', () => {
    expect(nombres({ texto: 'pisillo' })).toEqual([])
  })
})

describe('filtros (RF-02)', () => {
  it('muestra solo los abiertos', () => {
    const abiertos = nombres({ abierto: true })
    expect(abiertos).toContain('Pizzería La Llanera')
    expect(abiertos).not.toContain('El Bagre Dorado')
  })

  it('filtra por categoría, distancia, precio y delivery', () => {
    expect(buscar({ categoria: 1 })).toHaveLength(2)
    expect(buscar({ distancia: 2 }).every(({ distancia_km }) => distancia_km <= 2)).toBe(true)
    expect(nombres({ precio: 'mas-de-10' })).toEqual(['Parrilla El Estero'])
    expect(buscar({ delivery: true }).every(({ ofrece_delivery }) => ofrece_delivery)).toBe(true)
  })

  it('cada restaurante cae en un solo rango de precio', () => {
    const porRango = ['hasta-5', '5-a-10', 'mas-de-10'].flatMap((precio) => nombres({ precio }))
    expect(porRango.toSorted()).toEqual(nombres({}).toSorted())
  })
})

describe('orden y Top (RF-03 y RF-04)', () => {
  it('una reseña de 5 estrellas no supera a cien de 4,7', () => {
    const una = calcularValoracion({ 5: 1 }).valoracion
    const cien = calcularValoracion({ 5: 70, 4: 30 }).valoracion
    expect(una).toBeCloseTo(4.09, 2)
    expect(cien).toBeCloseTo(4.64, 2)
    expect(cien).toBeGreaterThan(una)
  })

  it('si la nota empata, va primero el más cercano', () => {
    const lejos = { id: 'lejos', valoracion: 4.52, distancia_km: 5 }
    const cerca = { id: 'cerca', valoracion: 4.48, distancia_km: 1 }
    const mejor = { id: 'mejor', valoracion: 4.8, distancia_km: 9 }
    const orden = (cual) => ordenar([lejos, cerca, mejor], cual).map(({ id }) => id)
    expect(orden('valoracion')).toEqual(['mejor', 'cerca', 'lejos'])
    expect(orden('cercania')).toEqual(['cerca', 'lejos', 'mejor'])
  })

  it('el Top trae los primeros de la lista completa', () => {
    const top = topDeLugares({ punto, cantidad: 5 }, VIERNES_7PM)
    expect(top.map(({ nombre }) => nombre)).toEqual(nombres({}).slice(0, 5))
  })
})

describe('reglas de negocio', () => {
  it('RN-04: la reseña oculta ni se muestra ni cuenta', () => {
    expect(resenasDe({ id: 15 }).some(({ estado }) => estado === 'OCULTA')).toBe(false)
    expect(
      contarEstrellas([
        { estrellas: 5, estado: 'PUBLICADA' },
        { estrellas: 4, estado: 'REPORTADA' },
        { estrellas: 1, estado: 'OCULTA' },
      ]),
    ).toEqual({ 1: 0, 2: 0, 3: 0, 4: 1, 5: 1 })
  })

  it('RN-06: el restaurante Pendiente no se ve ni con el enlace directo', () => {
    expect(nombres({})).not.toContain('Hamburguesas Por Aprobar')
    expect(obtenerRestaurante({ id: 30, punto }, VIERNES_7PM)).toBeNull()
  })
})

describe('perfil, distancia, tasa y saludo', () => {
  it('Pizzería La Llanera queda a 2,4 km, como en la Figura 18', () => {
    const llanera = obtenerRestaurante({ id: 15, punto }, VIERNES_7PM)
    expect(llanera.distancia_km).toBeCloseTo(2.4, 1)
    expect(llanera.fotos.map(({ orden }) => orden)).toEqual([1, 2, 3])
  })

  it('un grado de latitud mide unos 111 km', () => {
    expect(distanciaEnKm({ lat: 8, lng: -70 }, { lat: 9, lng: -70 })).toBeCloseTo(111.2, 1)
  })

  it('usa la última tasa registrada', () => {
    expect(tasaVigente().fecha).toBe('2026-12-25')
  })

  it.each([
    ['Barinas', '¡Épale, llanero!'],
    ['Lara', '¡Hola, guaro!'],
    ['Zulia', '¿Qué hubo, primo?'],
    ['Mérida', '¿Qué más, gocho?'],
    ['Caracas', '¿Qué más, chamo?'],
  ])('en %s saluda «%s» (RF-25)', (estado, saludo) => {
    expect(obtenerRegion({ estado }).saludo).toBe(saludo)
  })
})
