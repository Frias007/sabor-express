import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  buscarRestaurantes,
  obtenerCategoriasParaFiltrar,
  obtenerRegiones,
  obtenerTop,
} from '../lib/api.js'
import { ContextoSesion } from '../lib/sesion.js'
import { ContextoUbicacion } from '../lib/ubicacion.js'
import { useConsulta } from '../lib/useConsulta.js'
import Inicio from './Inicio.jsx'

// Se prueba qué le pide el Inicio a la ventanilla y qué dibuja con la respuesta. La respuesta
// es de mentira: así no hace falta un navegador ni una API.
vi.mock('../lib/useConsulta.js', () => ({ useConsulta: vi.fn() }))
vi.mock('../componentes/TarjetaRestaurante.jsx', () => ({
  default: ({ restaurante, puesto }) => `«${restaurante.id}${puesto ? ` puesto ${puesto}` : ''}»`,
}))

const punto = { lat: 8.6, lng: -70.2 }
const locales = (cuantos) => Array.from({ length: cuantos }, (_, i) => ({ id: i + 1 }))
const REGIONES = [
  { id: 1, estado: 'Barinas', saludo: '¡Épale, barinés!' },
  { id: 4, estado: 'Zulia', saludo: '¿Qué hubo, primo?' },
]
let pedidos

function abrir(
  ruta,
  { cuantos = 8, atrasados = false, usuario = null, estado = 'sin-pedir' } = {},
) {
  pedidos = new Map()
  useConsulta.mockImplementation((consultar, pedido) => {
    pedidos.set(consultar, pedido)
    if (consultar === obtenerCategoriasParaFiltrar) return { datos: [{ id: 6, nombre: 'Desayunos' }] }
    if (consultar === buscarRestaurantes || consultar === obtenerTop)
      return { datos: locales(cuantos), atrasados }
    if (consultar === obtenerRegiones) return { datos: REGIONES }
    return {}
  })
  return renderToString(
    <ContextoSesion value={{ usuario }}>
      <ContextoUbicacion value={{ punto, estado, esPropia: estado === 'activa' }}>
        <StaticRouter location={ruta}>
          <Inicio />
        </StaticRouter>
      </ContextoUbicacion>
    </ContextoSesion>,
  )
}

const activas = (pantalla) =>
  [...pantalla.matchAll(/<button[^>]*aria-pressed="true"[^>]*>(.*?)<\/button>/g)].map(([, dentro]) =>
    dentro.replace(/<svg.*?<\/svg>/g, ''),
  )
const tarjetas = (pantalla) => pantalla.match(/«\d+[^»]*»/g) ?? []

const titulo = (pantalla) => pantalla.match(/<h1[^>]*>(.*?)<\/h1>/)[1]

beforeEach(() => vi.clearAllMocks())
afterEach(() => vi.unstubAllGlobals())

describe('los restaurantes en el Inicio (RF-02 a RF-04)', () => {
  it('al entrar está activo «Todos», por valoración y distancia', () => {
    const pantalla = abrir('/')
    expect(activas(pantalla)).toEqual(['Todos'])
    expect(pedidos.get(buscarRestaurantes)).toEqual({ punto, categoria: null, orden: 'valoracion' })
    expect(tarjetas(pantalla)).toHaveLength(8)
    expect(pantalla).toContain('8 locales')
    expect(pantalla).not.toContain('puesto')
    expect(pantalla).not.toContain('Ver más locales')
  })

  it('«Top» pide los mejor valorados, los numera y explica cómo se eligen', () => {
    const pantalla = abrir('/?top=1', { cuantos: 3 })
    expect(activas(pantalla)).toEqual(['Top'])
    expect(pedidos.get(obtenerTop)).toEqual({ punto, cantidad: 5 })
    expect(pedidos.has(buscarRestaurantes)).toBe(false)
    expect(tarjetas(pantalla)).toEqual(['«1 puesto 1»', '«2 puesto 2»', '«3 puesto 3»'])
    expect(pantalla).toContain('href="/top"')
  })

  it('mientras llega el Top, la lista anterior no lleva puestos', () => {
    expect(abrir('/?top=1', { atrasados: true })).not.toContain('puesto')
  })

  it('un tipo de comida cambia la lista ahí mismo', () => {
    expect(activas(abrir('/?categoria=6'))).toEqual(['Desayunos'])
    expect(pedidos.get(buscarRestaurantes).categoria).toBe(6)
  })

  it.each([
    ['/', 10, true],
    ['/?ver=20', 20, true],
    ['/?ver=30', 23, false],
    ['/?ver=-5', 10, true],
  ])('con 23 locales, %s muestra %i', (ruta, cuantos, hayMas) => {
    const pantalla = abrir(ruta, { cuantos: 23 })
    expect(tarjetas(pantalla)).toHaveLength(cuantos)
    expect(pantalla.includes('Ver más locales')).toBe(hayMas)
  })

  it('si no hay locales, ofrece verlos todos', () => {
    expect(abrir('/?categoria=99', { cuantos: 0 })).toContain('Aún no hay locales aquí')
  })
})

describe('el saludo (RF-25)', () => {
  const INVITACION = 'Elige tu estado'

  it('sin cuenta es el de Barinas, como está guardado hoy, y se puede cambiar', () => {
    const pantalla = abrir('/')
    expect(titulo(pantalla)).toBe('¡Épale, barinés!')
    expect(pantalla.replaceAll('<!-- -->', '')).toContain('¿No eres de Barinas? Elige tu estado')
  })

  it('el estado elegido en el teléfono se recuerda', () => {
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ ...REGIONES[1], id: 4 }) })
    expect(titulo(abrir('/'))).toBe('¿Qué hubo, primo?')
  })

  it('con cuenta es el de su estado, sin el enlace', () => {
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(REGIONES[1]) })
    const pantalla = abrir('/', {
      usuario: { nombre: 'Ana', rol: 'USUARIO', region: { estado: 'Lara', saludo: '¡Hola, guaro!' } },
    })
    expect(titulo(pantalla)).toBe('¡Hola, guaro!')
    expect(pantalla).not.toContain(INVITACION)
    expect(pedidos.has(obtenerRegiones)).toBe(false)
  })
})

describe('la ubicación en el Inicio (RNF-07)', () => {
  const PREGUNTA = '¿Te mostramos lo que te queda más cerca?'

  it('a quien no la ha compartido, lo invita', () => {
    const pantalla = abrir('/')
    expect(pantalla).toContain(PREGUNTA)
    expect(pantalla).toContain('Usar mi ubicación')
    expect(pantalla).not.toContain('Ver los más cercanos')
  })

  it('no aparece mientras se revisa si ya había dado permiso', () => {
    expect(abrir('/', { estado: 'revisando' })).not.toContain(PREGUNTA)
  })

  it('con la ubicación, ofrece los más cercanos del tipo elegido', () => {
    const pantalla = abrir('/?categoria=6', { estado: 'activa' })
    expect(pantalla).not.toContain(PREGUNTA)
    expect(pantalla).toContain('href="/restaurantes?categoria=6&amp;orden=cercania"')
  })
})
