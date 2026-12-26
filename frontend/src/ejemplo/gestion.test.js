import { beforeEach, describe, expect, it } from 'vitest'
import { CENTRO_DE_BARINAS as punto } from '../lib/ubicacion.js'
import {
  cambiarEstadoDelLocal,
  categoriasConUso,
  decidirReclamo,
  guardarCategoria,
  guardarRegion,
  historialDeTasas,
  marcarTipica,
  quitarCategoria,
  registrarTasa,
  restaurantesPorRevisar,
} from './administradores.js'
import { buscarRestaurantes, obtenerRestaurante, resenasDe, tasaVigente } from './cocina.js'
import { entrarComoEjemplo, obtenerSesion } from './cuentas.js'
import { buscarPorId, despensa, hoy, reponer } from './despensa.js'
import {
  actualizarLocal,
  guardarFotos,
  guardarHorario,
  guardarPlato,
  localesSinDueno,
  misLocales,
  quitarPlato,
  reclamarLocal,
  registrarLocal,
  responderResena,
} from './duenos.js'
import { obtenerReceta } from './recetario.js'

const [MARIA, DUENO, ADMIN] = [2, 3, 1]
const LA_LLANERA = 15
const entrar = (id) => entrarComoEjemplo({ id })
const seVe = (id) => buscarRestaurantes({ punto }).some((local) => local.id === id)

const LOCAL = {
  nombre: 'Areperas del Llano',
  descripcion: 'Arepas a toda hora.',
  direccion: 'Av. Cuatricentenaria',
  ubicacion: { lat: 8.62, lng: -70.21 },
  telefono: '0273 111 22 33',
  categorias: [2],
  ofrece_delivery: false,
}

beforeEach(reponer)

describe('registrar o reclamar un local (RF-19)', () => {
  it('RN-06: queda Pendiente, sin verse, hasta que el administrador lo aprueba (RF-22)', () => {
    entrar(MARIA)
    const { id } = registrarLocal(LOCAL)
    expect(obtenerSesion().rol).toBe('DUEÑO')
    expect(buscarPorId('restaurantes', id)).toMatchObject({
      estado: 'PENDIENTE',
      telefono: '+58 273-1112233',
    })
    expect(seVe(id)).toBe(false)

    entrar(ADMIN)
    cambiarEstadoDelLocal({ id, estado: 'ACTIVO' })
    expect(seVe(id)).toBe(true)
    // Aún sin fotos, horario ni menú: la ficha no debe romperse.
    expect(obtenerRestaurante({ id, punto })).toMatchObject({
      fotos: [],
      precio_promedio: null,
      horario_ahora: { abierto: false, sin_horario: true },
    })
    expect(buscarRestaurantes({ punto, precio: 'hasta-10' }).some((l) => l.id === id)).toBe(false)
  })

  it('si lo rechazan, el dueño corrige y vuelve a Pendiente (Figura 15)', () => {
    entrar(MARIA)
    const { id } = registrarLocal(LOCAL)
    entrar(ADMIN)
    cambiarEstadoDelLocal({ id, estado: 'RECHAZADO' })
    entrar(MARIA)
    actualizarLocal({ ...LOCAL, id, nombre: 'Arepera del Llano' })
    expect(buscarPorId('restaurantes', id)).toMatchObject({
      nombre: 'Arepera del Llano',
      estado: 'PENDIENTE',
    })
  })

  it('el local reclamado sigue visible y solo cambia de dueño al aprobarse', () => {
    entrar(MARIA)
    reclamarLocal({ restaurante_id: 12 })
    expect(() => reclamarLocal({ restaurante_id: 12 })).toThrow('Ya reclamaste')
    expect(seVe(12)).toBe(true)
    expect(misLocales().locales).toEqual([])
    expect(() => guardarFotos({ restaurante_id: 12, urls: [] })).toThrow('no es tuyo')

    entrar(ADMIN)
    const { reclamos } = restaurantesPorRevisar()
    decidirReclamo({ id: reclamos.find(({ usuario_id }) => usuario_id === MARIA).id, aprobar: true })
    // El otro reclamo del mismo local queda rechazado.
    expect(restaurantesPorRevisar().reclamos).toEqual([])
    expect(localesSinDueno().some(({ id }) => id === 12)).toBe(false)
    entrar(MARIA)
    expect(misLocales().locales.map(({ id }) => id)).toEqual([12])
  })

  it('marca los datos que faltan', () => {
    entrar(MARIA)
    try {
      registrarLocal({ categorias: [], telefono: '123' })
    } catch (error) {
      expect(Object.keys(error.campos).toSorted()).toEqual([
        'categorias',
        'descripcion',
        'direccion',
        'nombre',
        'telefono',
        'ubicacion',
      ])
    }
    expect(obtenerSesion().rol).toBe('USUARIO')
  })
})

describe('gestionar mi restaurante (RF-20)', () => {
  beforeEach(() => entrar(DUENO))

  it('actualiza los datos, pero no el nombre ya aprobado', () => {
    actualizarLocal({ ...LOCAL, id: LA_LLANERA })
    expect(obtenerRestaurante({ id: LA_LLANERA, punto })).toMatchObject({
      nombre: 'Pizzería La Llanera',
      direccion: 'Av. Cuatricentenaria',
      estado: 'ACTIVO',
    })
  })

  it('guarda un horario que pasa de medianoche y rechaza turnos cruzados', () => {
    const guardar = (...horarios) => guardarHorario({ restaurante_id: LA_LLANERA, horarios })
    guardar({ dia: 4, abre: '18:00', cierra: '02:00' })
    const sabado1am = new Date('2026-12-26T01:00:00-04:00')
    expect(obtenerRestaurante({ id: LA_LLANERA, punto }, sabado1am).horario_ahora.abierto).toBe(true)

    expect(() =>
      guardar({ dia: 4, abre: '18:00', cierra: '02:00' }, { dia: 5, abre: '01:00', cierra: '03:00' }),
    ).toThrow()
    expect(() => guardar({ dia: 4, abre: '18:00', cierra: '' })).toThrow()
    // Un turno puede empezar justo cuando termina el otro.
    guardar({ dia: 4, abre: '11:00', cierra: '15:00' }, { dia: 4, abre: '15:00', cierra: '20:00' })
    expect(obtenerRestaurante({ id: LA_LLANERA, punto }).horarios).toHaveLength(2)
  })

  it('ordena las fotos y cambia el menú', () => {
    guardarFotos({ restaurante_id: LA_LLANERA, urls: ['b', 'a'] })
    const plato = guardarPlato({
      restaurante_id: LA_LLANERA,
      nombre: 'Calzone',
      precio_usd: '7,5',
      disponible: true,
    })
    guardarPlato({ ...plato, precio_usd: '9' })
    quitarPlato({ id: 1500, restaurante_id: LA_LLANERA })

    const { fotos, productos } = obtenerRestaurante({ id: LA_LLANERA, punto })
    expect(fotos.map(({ url, orden }) => [url, orden])).toEqual([['b', 1], ['a', 2]])
    expect(productos.find(({ nombre }) => nombre === 'Calzone').precio_usd).toBe('9.00')
    expect(productos.some(({ id }) => id === 1500)).toBe(false)
  })

  it('RNF-08: rechaza precios negativos o en cero', () => {
    for (const precio_usd of ['-1', '0', '', 'gratis']) {
      expect(() =>
        guardarPlato({ restaurante_id: LA_LLANERA, nombre: 'Pizza', precio_usd }),
      ).toThrow()
    }
  })

  it('RNF-06: no puede tocar el local de otro', () => {
    expect(() => guardarFotos({ restaurante_id: 8, urls: [] })).toThrow('no es tuyo')
    expect(() => guardarPlato({ restaurante_id: 8, nombre: 'X', precio_usd: '1' })).toThrow()
    expect(() => guardarPlato({ id: 800, restaurante_id: 15, nombre: 'X', precio_usd: '1' })).toThrow(
      'no es de tu menú',
    )
    expect(() => responderResena({ resena_id: 6, texto: 'Hola' })).toThrow('no es tuyo')
    entrar(MARIA)
    expect(() => guardarFotos({ restaurante_id: LA_LLANERA, urls: [] })).toThrow('no tiene permiso')
  })
})

describe('responder reseñas (RF-21)', () => {
  it('una respuesta por reseña, y la reseña sigue publicada (RN-03)', () => {
    entrar(DUENO)
    responderResena({ resena_id: 3, texto: '¡Gracias, Yuleisy!' })
    expect(() => responderResena({ resena_id: 3, texto: 'Otra' })).toThrow('Ya respondiste')
    const resena = resenasDe({ id: LA_LLANERA }).find(({ id }) => id === 3)
    expect(resena).toMatchObject({
      estado: 'PUBLICADA',
      respuesta: { texto: '¡Gracias, Yuleisy!' },
    })
  })
})

describe('panel del administrador (RF-22 y RF-24)', () => {
  beforeEach(() => entrar(ADMIN))

  it('suspende y reactiva, y solo permite los pasos de la Figura 15', () => {
    cambiarEstadoDelLocal({ id: LA_LLANERA, estado: 'SUSPENDIDO' })
    expect(seVe(LA_LLANERA)).toBe(false)
    expect(() => cambiarEstadoDelLocal({ id: LA_LLANERA, estado: 'RECHAZADO' })).toThrow()
    cambiarEstadoDelLocal({ id: LA_LLANERA, estado: 'ACTIVO' })
    expect(seVe(LA_LLANERA)).toBe(true)
  })

  it('registra la tasa de hoy y, si se equivoca, la corrige (RF-06)', () => {
    const antes = historialDeTasas().filter(({ fecha }) => fecha !== hoy()).length
    registrarTasa({ valor_bs: '510' })
    registrarTasa({ valor_bs: '512,35' })
    expect(tasaVigente()).toMatchObject({ fecha: hoy(), valor_bs: '512.35', registrada_por: ADMIN })
    expect(historialDeTasas()).toHaveLength(antes + 1)
    expect(() => registrarTasa({ valor_bs: '-5' })).toThrow()
  })

  it('gestiona categorías, sin repetir y sin quitar las que están en uso', () => {
    guardarCategoria({ lista: 'restaurantes', nombre: 'Heladerías' })
    const { id } = categoriasConUso().restaurantes.at(-1)
    expect(() => guardarCategoria({ lista: 'restaurantes', nombre: 'heladeria' })).toThrow()
    guardarCategoria({ lista: 'restaurantes', id, nombre: 'Helados' })
    expect(categoriasConUso().restaurantes.at(-1)).toMatchObject({ nombre: 'Helados', usos: 0 })
    quitarCategoria({ lista: 'restaurantes', id })
    expect(() => quitarCategoria({ lista: 'restaurantes', id: 1 })).toThrow('en uso')
  })

  it('marca recetas típicas y configura saludos', () => {
    marcarTipica({ id: 7, es_tipica: true })
    expect(obtenerReceta({ id: 7 }).es_tipica).toBe(true)
    guardarRegion({ id: 1, estado: 'Barinas', saludo: '¡Epa, llanero!' })
    expect(obtenerSesion().region.saludo).toBe('¡Epa, llanero!')
    guardarRegion({ estado: 'Portuguesa', saludo: '¡Épale, llanero!' })
    expect(despensa.regiones).toHaveLength(8)
    expect(() => guardarRegion({ estado: 'zulia', saludo: 'Hola' })).toThrow()
  })

  it('RNF-06: nadie más entra', () => {
    for (const id of [MARIA, DUENO]) {
      entrar(id)
      expect(() => restaurantesPorRevisar()).toThrow('no tiene permiso')
      expect(() => registrarTasa({ valor_bs: '1' })).toThrow('no tiene permiso')
      expect(() => cambiarEstadoDelLocal({ id: 30, estado: 'ACTIVO' })).toThrow('no tiene permiso')
    }
  })
})
