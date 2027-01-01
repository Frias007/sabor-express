import { afterEach, describe, expect, it, vi } from 'vitest'
import { estadoDe } from './estados.js'
import { BARINAS, guardarRegionElegida, regionDelVisitante, regionElegida } from './region.js'
import { pedirPunto, yaDioPermiso } from './ubicacion.js'

const REGIONES = [
  { id: 1, estado: 'Barinas', saludo: '¡Épale, llanero!' },
  { id: 4, estado: 'Zulia', saludo: '¿Qué hubo, primo?' },
  { id: 5, estado: 'Táchira', saludo: '¿Qué más, gocho?' },
]
const [deBarinas, deZulia, deTachira] = REGIONES

afterEach(() => vi.unstubAllGlobals())

describe('a quién se saluda y cómo (RF-25)', () => {
  const ver = (datos) => regionDelVisitante({ regiones: REGIONES, ...datos })

  it('manda lo elegido; después, dónde está; y si no, Barinas', () => {
    expect(ver({ elegida: deZulia, estado: 'Táchira' })).toBe(deZulia)
    expect(ver({ estado: 'Táchira' })).toBe(deTachira)
    expect(ver({})).toBe(deBarinas)
  })

  it('un estado sin saludo todavía, o estar fuera del país, deja el de Barinas', () => {
    expect(ver({ estado: 'Carabobo' })).toBe(deBarinas)
    expect(ver({ estado: null })).toBe(deBarinas)
  })

  it('encuentra el estado aunque el administrador lo escriba sin acento', () => {
    const regiones = [{ id: 9, estado: 'tachira', saludo: '¡Hola!' }]
    expect(regionDelVisitante({ regiones, estado: 'Táchira' }).id).toBe(9)
  })

  it('si el administrador cambió el saludo elegido, sale el nuevo', () => {
    expect(ver({ elegida: { ...deZulia, saludo: 'viejo' } }).saludo).toBe('¿Qué hubo, primo?')
  })

  it('mientras el servidor despierta, ya saluda', () => {
    expect(regionDelVisitante({ elegida: null })).toBe(BARINAS)
    expect(regionDelVisitante({ elegida: deZulia })).toBe(deZulia)
  })

  it('la elección queda en el teléfono, y una dañada no rompe nada', () => {
    const libreta = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (nombre) => libreta.get(nombre) ?? null,
      setItem: (nombre, valor) => libreta.set(nombre, valor),
    })
    expect(regionElegida()).toBe(null)
    guardarRegionElegida(deZulia)
    expect(regionElegida()).toEqual(deZulia)
    libreta.set('sabor-express:region', '{roto')
    expect(regionElegida()).toBe(null)
  })
})

describe('en qué estado cae un punto (ficha 0015)', () => {
  // La capital de cada estado y, para Barinas y sus vecinos, pueblos cercanos al límite.
  it.each([
    ['Barinas', 8.6314, -70.2092],
    ['Barinas', 8.757, -69.927], // Sabaneta
    ['Barinas', 7.806, -71.17], // Santa Bárbara
    ['Barinas', 8.0814, -69.33], // Ciudad de Nutrias
    ['Barinas', 8.226, -70.83], // Socopó
    ['Apure', 8.05, -69.33], // Bruzual, al otro lado del río
    ['Portuguesa', 9.045, -69.75],
    ['Mérida', 8.598, -71.144],
    ['Táchira', 7.767, -72.225],
    ['Táchira', 7.81, -72.443], // San Antonio, en la frontera
    ['Apure', 7.887, -67.473],
    ['Lara', 10.067, -69.347],
    ['Zulia', 10.643, -71.61],
    ['Trujillo', 9.37, -70.43],
    ['Caracas', 10.506, -66.915],
    ['Miranda', 10.344, -67.04],
    ['La Guaira', 10.6, -66.93],
    ['Falcón', 11.404, -69.673],
    ['Yaracuy', 10.34, -68.74],
    ['Carabobo', 10.162, -68.008],
    ['Aragua', 10.247, -67.596],
    ['Guárico', 9.91, -67.354],
    ['Cojedes', 9.66, -68.59],
    ['Anzoátegui', 10.13, -64.69],
    ['Sucre', 10.454, -64.18],
    ['Monagas', 9.745, -63.183],
    ['Nueva Esparta', 10.957, -63.85],
    ['Bolívar', 8.122, -63.55],
    ['Delta Amacuro', 9.06, -62.05],
    ['Amazonas', 5.664, -67.62],
  ])('%s (%f, %f)', async (estado, lat, lng) => {
    expect(await estadoDe({ lat, lng })).toBe(estado)
  })

  it('fuera de Venezuela no es ninguno', async () => {
    expect(await estadoDe({ lat: 4.71, lng: -74.07 })).toBe(null) // Bogotá
  })
})

describe('el permiso de ubicación (RNF-07)', () => {
  const con = (state) => ({ permissions: { query: async () => ({ state }) } })

  it('solo se usa sola si el permiso ya estaba dado', async () => {
    expect(await yaDioPermiso(con('granted'))).toBe(true)
    expect(await yaDioPermiso(con('prompt'))).toBe(false)
    expect(await yaDioPermiso(con('denied'))).toBe(false)
  })

  it('si el navegador no sabe decirlo, no se asume nada', async () => {
    expect(await yaDioPermiso({})).toBe(false)
    const falla = { permissions: { query: () => Promise.reject(new TypeError()) } }
    expect(await yaDioPermiso(falla)).toBe(false)
  })

  it('sin GPS o sin permiso, falla con calma', async () => {
    await expect(pedirPunto({})).rejects.toThrow()
    const negado = { geolocation: { getCurrentPosition: (_, fallar) => fallar(new Error('no')) } }
    await expect(pedirPunto(negado)).rejects.toThrow('no')
  })
})
