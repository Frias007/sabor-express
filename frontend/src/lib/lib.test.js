import { describe, expect, it } from 'vitest'
import { conCambio, cuantosFiltros, leerFiltros, sinFiltros } from './filtros.js'
import {
  contar,
  detalleDelHorario,
  enBolivares,
  enCantidad,
  enDolares,
  enFecha,
  enHora,
  enKilometros,
  enlaceDeLlamada,
  enLista,
  enTasa,
  enTelefono,
  horarioSemanal,
  NBSP,
} from './formatos.js'
import { enlaceDeRuta, MEDIOS } from './googleMaps.js'
import { espacioDe, leerVolver } from './sesion.js'
import { escribirTengo, leerTengo } from './tengo.js'

// Los textos usan espacios que no se parten; aquí se cambian por normales.
const normal = (texto) => texto.replaceAll(NBSP, ' ')

describe('precios (RF-06)', () => {
  it('muestra dólares y bolívares como se escriben aquí', () => {
    expect(enDolares('8.00')).toBe('$8')
    expect(enDolares('7.50')).toBe('$7,50')
    expect(normal(enBolivares(4000))).toBe('Bs 4.000,00')
    expect(normal(enBolivares(1234567.5))).toBe('Bs 1.234.567,50')
  })

  it('dice de dónde salió la tasa y de qué día es', () => {
    const fecha = '2027-01-02'
    expect(enTasa({ origen: 'BCV', fecha })).toBe('Tasa BCV del 2 de enero de 2027')
    expect(enTasa({ origen: 'MANUAL', fecha })).toBe(
      'Tasa registrada por el equipo el 2 de enero de 2027',
    )
    // Mientras Render termina de publicar, la API todavía no dice el origen.
    expect(enTasa({ fecha })).toBe('Tasa del 2 de enero de 2027')
  })
})

describe('textos', () => {
  it('escribe horas, fechas, distancias y cantidades', () => {
    expect(normal(enHora('00:30'))).toBe('12:30 a. m.')
    expect(normal(enHora('12:00'))).toBe('12:00 p. m.')
    expect(normal(enHora('18:05'))).toBe('6:05 p. m.')
    expect(enFecha('2026-12-01')).toBe('1 de diciembre de 2026')
    expect(normal(enKilometros(2.39))).toBe('2,4 km')
    expect(contar(1, 'reseña')).toBe('1 reseña')
    expect(contar(9, 'local', 'locales')).toBe('9 locales')
  })

  it('muestra el teléfono local y llama con el código del país', () => {
    expect(enTelefono('+58 273-5526335')).toBe('0273-5526335')
    expect(enlaceDeLlamada('+58 273-5526335')).toBe('tel:+582735526335')
  })

  it('explica cuándo abre o cierra', () => {
    const detalle = (abierto, hora, dia, en_dias) =>
      normal(detalleDelHorario({ abierto, siempre: false, cambio: { hora, dia, en_dias } }))
    expect(detalle(true, '01:00', 5, 1)).toBe('cierra a la 1:00 a. m.')
    expect(detalle(true, '00:00', 5, 1)).toBe('cierra a medianoche')
    expect(detalle(false, '18:00', 4, 0)).toBe('abre a las 6:00 p. m.')
    expect(detalle(false, '11:00', 5, 1)).toBe('abre mañana a las 11:00 a. m.')
    expect(detalle(false, '11:00', 1, 3)).toBe('abre el martes a las 11:00 a. m.')
    expect(detalleDelHorario({ abierto: true, siempre: true, cambio: null })).toBe('las 24 horas')
  })

  it('arma la semana completa, con los días cerrados', () => {
    const semana = horarioSemanal([
      { dia: 4, abre: '18:00', cierra: '21:00' },
      { dia: 4, abre: '11:00', cierra: '15:00' },
    ])
    expect(semana).toHaveLength(7)
    expect(semana[0].turnos).toEqual(['Cerrado'])
    expect(semana[4].turnos.map(normal)).toEqual([
      '11:00 a. m. a 3:00 p. m.',
      '6:00 p. m. a 9:00 p. m.',
    ])
  })
})

describe('ruta en Google Maps (RF-09)', () => {
  it('ofrece carro, moto y a pie', () => {
    expect(MEDIOS.map(({ id }) => id)).toEqual(['carro', 'moto', 'pie'])
  })

  it('lleva el destino y el medio, pero no la ubicación de la persona (RNF-07)', () => {
    const enlace = new URL(enlaceDeRuta({ lat: 8.6129, lng: -70.2203 }, 'driving'))
    expect(enlace.origin + enlace.pathname).toBe('https://www.google.com/maps/dir/')
    expect(Object.fromEntries(enlace.searchParams)).toEqual({
      api: '1',
      destination: '8.6129,-70.2203',
      travelmode: 'driving',
    })
  })
})

describe('filtros en la dirección', () => {
  it('lee los filtros e ignora valores desconocidos', () => {
    const filtros = leerFiltros(
      new URLSearchParams('q=pizza&abierto=1&distancia=2&precio=gratis&orden=otro'),
    )
    expect(filtros).toMatchObject({
      texto: 'pizza',
      abierto: true,
      distancia: 2,
      precio: null,
      orden: 'valoracion',
    })
    expect(cuantosFiltros(filtros)).toBe(2)
  })

  it('cambia y quita filtros sin perder la búsqueda', () => {
    const inicio = new URLSearchParams('q=pizza')
    const conAbierto = conCambio(inicio, 'abierto', true)
    expect(conAbierto.toString()).toBe('q=pizza&abierto=1')
    expect(conCambio(conAbierto, 'abierto', false).toString()).toBe('q=pizza')
    expect(sinFiltros(conAbierto).toString()).toBe('q=pizza')
  })
})

describe('recetas (RF-16 y RF-17)', () => {
  it.each([
    ['2.00', 'unidades', '2 unidades'],
    ['1.00', 'unidades', '1 unidad'],
    ['0.50', 'tazas', '½ taza'],
    ['2.50', 'litros', '2 ½ litros'],
    ['600.00', 'g', '600 g'],
    ['1.33', 'tazas', '1,33 tazas'],
  ])('%s %s se lee «%s»', (cantidad, unidad, texto) => {
    expect(normal(enCantidad(cantidad, unidad))).toBe(texto)
  })

  it('une lo que falta con «y»', () => {
    expect(enLista(['leche'])).toBe('leche')
    expect(enLista(['huevo', 'leche'])).toBe('huevo y leche')
  })

  it('los ingredientes marcados van y vienen en la dirección', () => {
    const ids = [4, 7]
    expect(leerTengo(new URLSearchParams(escribirTengo(ids)))).toEqual(ids)
    expect(leerTengo(new URLSearchParams('tengo=4,x,-1'))).toEqual([4])
    expect(leerTengo(new URLSearchParams())).toEqual([])
  })
})

describe('sesión (RF-10)', () => {
  it('cada rol llega a su espacio (Figura 20)', () => {
    expect(espacioDe({ rol: 'USUARIO' })).toBe('/cuenta')
    expect(espacioDe({ rol: 'DUEÑO' })).toBe('/gestion/dueno')
    expect(espacioDe({ rol: 'ADMINISTRADOR' })).toBe('/gestion/administrador')
  })

  it('después de entrar solo se vuelve a direcciones de la app', () => {
    const volver = (destino) => leerVolver(new URLSearchParams({ volver: destino }))
    expect(volver('/restaurantes/15/resenas?valorar=1')).toBe('/restaurantes/15/resenas?valorar=1')
    for (const ajeno of ['https://otro.com', '//otro.com', '/\\otro.com', '']) {
      expect(volver(ajeno)).toBeNull()
    }
  })
})
