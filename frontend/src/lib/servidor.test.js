import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Un servidor de mentira que responde lo que se le va diciendo, en orden. Así se prueba
// qué hace la app cuando Render duerme, sin esperar un minuto de verdad.
let respuestas
let pedidos
let api
let servidor
let sesion
let guardado

const json = (estado, cuerpo) => () =>
  Promise.resolve(new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), { status: estado }))
const pagina = (estado) => () => Promise.resolve(new Response('<h1>Render</h1>', { status: estado }))
const sinRed = () => Promise.reject(new TypeError('Failed to fetch'))
const nuncaResponde = ({ signal }) =>
  new Promise((_, rechazar) => signal.addEventListener('abort', () => rechazar(signal.reason)))

const MARIA = { id: 2, nombre: 'María', rol: 'USUARIO' }
const enOrden = () => pedidos.map(({ metodo, ruta }) => `${metodo} ${ruta}`)

beforeEach(async () => {
  vi.useFakeTimers()
  vi.resetModules()
  respuestas = []
  pedidos = []
  guardado = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (nombre) => guardado.get(nombre) ?? null,
    setItem: (nombre, valor) => guardado.set(nombre, valor),
    removeItem: (nombre) => guardado.delete(nombre),
  })
  vi.stubGlobal('fetch', (url, opciones) => {
    pedidos.push({
      metodo: opciones.method,
      ruta: url.replace('/api', ''),
      token: opciones.headers.Authorization,
      tipo: opciones.headers['Content-Type'],
      cuerpo:
        typeof opciones.body === 'string' ? JSON.parse(opciones.body) : opciones.body,
    })
    return respuestas.shift()(opciones)
  })
  api = await import('./api.js')
  servidor = await import('./servidor.js')
  sesion = await import('./sesionGuardada.js')
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('mientras Render despierta', () => {
  it('insiste sola hasta que alguien contesta, sin dar error', async () => {
    respuestas = [sinRed, pagina(502), pagina(503), pagina(200), json(200, [{ id: 1 }])]
    const consulta = api.obtenerCategorias()
    await vi.advanceTimersByTimeAsync(500)
    expect(servidor.avisoDelServidor()).toBe('despertando')
    await vi.advanceTimersByTimeAsync(20_000)
    expect(await consulta).toEqual([{ id: 1 }])
    expect(pedidos).toHaveLength(5)
    expect(servidor.avisoDelServidor()).toBe(null)
  })

  it('avisa a los 3 segundos y, si nadie contesta en 20, vuelve a pedir', async () => {
    respuestas = [nuncaResponde, json(200, [])]
    const consulta = api.obtenerCategorias()
    await vi.advanceTimersByTimeAsync(2_900)
    expect(servidor.avisoDelServidor()).toBe(null)
    await vi.advanceTimersByTimeAsync(200)
    expect(servidor.avisoDelServidor()).toBe('despertando')
    await vi.advanceTimersByTimeAsync(20_000)
    expect(await consulta).toEqual([])
  })

  it('una respuesta normal no muestra ningún aviso', async () => {
    respuestas = [json(200, [])]
    await api.obtenerCategorias()
    expect(servidor.avisoDelServidor()).toBe(null)
  })

  it('si el servidor ya contestó hace poco, dice que está lento, no dormido', async () => {
    respuestas = [json(200, []), nuncaResponde, json(200, [])]
    await api.obtenerCategorias()
    const consulta = api.obtenerRegiones()
    await vi.advanceTimersByTimeAsync(3_100)
    expect(servidor.avisoDelServidor()).toBe('lento')
    await vi.advanceTimersByTimeAsync(20_000)
    await consulta
  })

  it('sin internet, lo dice', async () => {
    vi.stubGlobal('navigator', { onLine: false })
    respuestas = [sinRed, json(200, [])]
    const consulta = api.obtenerCategorias()
    await vi.advanceTimersByTimeAsync(500)
    expect(servidor.avisoDelServidor()).toBe('sin-conexion')
    await vi.advanceTimersByTimeAsync(2_000)
    await consulta
  })

  it('deja de insistir cuando la persona se va de la pantalla', async () => {
    respuestas = [sinRed]
    const control = new AbortController()
    const consulta = expect(api.obtenerCategorias(undefined, control.signal)).rejects.toThrow()
    await vi.advanceTimersByTimeAsync(500)
    control.abort()
    await consulta
    await vi.advanceTimersByTimeAsync(30_000)
    expect(pedidos).toHaveLength(1)
    expect(servidor.avisoDelServidor()).toBe(null)
  })
})

describe('lo que no se puede repetir', () => {
  const resena = { restaurante_id: 6, estrellas: 5, comentario: 'Sabroso' }

  it('primero despierta al servidor y después envía una sola vez', async () => {
    respuestas = [sinRed, json(200, {}), json(201, { id: 9 })]
    const envio = api.dejarResena(resena)
    await vi.advanceTimersByTimeAsync(5_000)
    expect(await envio).toEqual({ id: 9 })
    expect(enOrden()).toEqual(['GET /salud', 'GET /salud', 'POST /restaurantes/6/resenas'])
    expect(pedidos[2].cuerpo).toEqual({ estrellas: 5, comentario: 'Sabroso' })
  })

  it('si se corta a mitad de camino, no lo envía otra vez y lo explica', async () => {
    respuestas = [json(200, {}), sinRed]
    await expect(api.dejarResena(resena)).rejects.toThrow('Puede que sí se haya guardado')
    expect(pedidos).toHaveLength(2)
  })

  it('guardar un favorito sí se repite: el resultado es el mismo', async () => {
    respuestas = [sinRed, json(204)]
    const envio = api.cambiarFavorito({ restaurante_id: 6, guardar: true })
    await vi.advanceTimersByTimeAsync(2_000)
    await envio
    expect(enOrden()).toEqual(['PUT /favoritos/6', 'PUT /favoritos/6'])
  })
})

describe('los errores de Django', () => {
  it('trae un mensaje por cada campo', async () => {
    respuestas = [json(400, { correo: ['Escribe tu correo.'], clave: ['Escribe tu contraseña.'] })]
    await expect(api.iniciarSesion({})).rejects.toMatchObject({
      message: 'Revisa los datos marcados.',
      campos: { correo: 'Escribe tu correo.', clave: 'Escribe tu contraseña.' },
    })
  })

  it('distingue lo que no existe de lo que falló', async () => {
    respuestas = [json(404, { detail: 'No conseguimos este local.' }), pagina(500)]
    await expect(api.obtenerRestaurante({ id: 99 })).rejects.toMatchObject({ estado: 404 })
    await expect(api.obtenerCategorias()).rejects.toThrow('Algo falló de nuestro lado')
  })

  it('no ofrece un tipo de comida sin locales, y espera a que la API lo diga', async () => {
    const sopas = { id: 8, nombre: 'Sopas', locales: 3 }
    const antigua = { id: 1, nombre: 'Pizzas' }
    respuestas = [json(200, [sopas, { id: 10, nombre: 'Dulces', locales: 0 }, antigua])]
    expect(await api.obtenerCategoriasParaFiltrar()).toEqual([antigua, sopas])
  })

  it('«Platos fuertes» no lleva botón para filtrar locales, pero sigue en Recetas y en el panel', async () => {
    const lista = [{ id: 7, nombre: 'Platos fuertes', locales: 6 }]
    respuestas = [json(200, lista), json(200, lista), json(200, lista)]
    expect(await api.obtenerCategoriasParaFiltrar()).toEqual([])
    expect(await api.obtenerCategorias()).toEqual(lista)
    expect(await api.obtenerCategoriasDeReceta()).toEqual(lista)
  })
})

describe('el orden de los tipos de comida (ficha 0012)', () => {
  const lista = (...nombres) => nombres.map((nombre, i) => ({ id: i + 1, nombre }))
  const nombres = (tipos) => tipos.map(({ nombre }) => nombre)
  // Como llegan de Django: en el orden en que se crearon.
  const RESTAURANTES = lista(
    'Pizzas', 'Comida criolla', 'Parrilla y carnes', 'Pollo', 'Pescados y mariscos',
    'Desayunos', 'Platos fuertes', 'Sopas', 'Para picar', 'Dulces', 'Heladerías', 'Areperas',
  )
  const EN_ORDEN = [
    'Comida criolla', 'Parrilla y carnes', 'Pescados y mariscos', 'Pizzas', 'Pollo',
    'Desayunos', 'Platos fuertes', 'Sopas', 'Para picar', 'Dulces',
  ]

  it('es fijo, y los que agrega el administrador van al final', async () => {
    respuestas = [json(200, RESTAURANTES)]
    expect(nombres(await api.obtenerCategorias())).toEqual([...EN_ORDEN, 'Heladerías', 'Areperas'])
  })

  it('es el mismo en Recetas y en el panel del administrador', async () => {
    const recetas = lista('Dulces', 'Bebidas', 'Sopas', 'Desayunos')
    const esperado = ['Desayunos', 'Sopas', 'Dulces', 'Bebidas']
    respuestas = [json(200, recetas), json(200, { restaurantes: RESTAURANTES, recetas })]
    expect(nombres(await api.obtenerCategoriasDeReceta())).toEqual(esperado)
    const panel = await api.obtenerCategoriasConUso()
    expect(nombres(panel.recetas)).toEqual(esperado)
    expect(nombres(panel.restaurantes).slice(0, 10)).toEqual(EN_ORDEN)
  })

  it('también ordena los tipos dentro de cada local', async () => {
    const budare = { id: 6, nombre: 'El Budare', categorias: lista('Pizzas', 'Pollo', 'Comida criolla') }
    respuestas = [json(200, [budare])]
    const [local] = await api.buscarRestaurantes({})
    expect(nombres(local.categorias)).toEqual(['Comida criolla', 'Pizzas', 'Pollo'])
  })
})

describe('la sesión', () => {
  const entrar = async () => {
    respuestas = [json(200, { token: 'abc', usuario: MARIA })]
    await api.iniciarSesion({ correo: 'maria@example.com', clave: 'secreta123' })
    pedidos.length = 0
  }

  it('guarda el token al entrar, lo muestra en cada pedido y sobrevive a cerrar la app', async () => {
    await entrar()
    respuestas = [json(200, [])]
    await api.obtenerFavoritos({})
    expect(pedidos[0].token).toBe('Token abc')

    vi.resetModules()
    const otraVez = await import('./sesionGuardada.js')
    expect(otraVez.sesionGuardada()).toEqual({ token: 'abc', usuario: MARIA })
  })

  it('nunca guarda la contraseña', async () => {
    await entrar()
    expect([...guardado.values()].join()).not.toContain('secreta123')
  })

  it('si Django ya no reconoce el token, lo borra y sigue como visitante', async () => {
    await entrar()
    respuestas = [json(401, { detail: 'Tu sesión se cerró.' }), json(200, { id: 6, nombre: 'El Budare' })]
    expect(await api.obtenerRestaurante({ id: 6 })).toMatchObject({ id: 6 })
    expect(pedidos.map(({ token }) => token)).toEqual(['Token abc', undefined])
    expect(sesion.sesionGuardada()).toBe(null)
    expect(guardado.size).toBe(0)
  })

  it('al salir se olvida enseguida, y Django borra el token aunque esté dormido', async () => {
    await entrar()
    respuestas = [sinRed, json(204), json(200, { token: 'nuevo', usuario: MARIA })]
    api.cerrarSesion()
    expect(sesion.sesionGuardada()).toBe(null)
    // Entrar otra vez espera a que el token viejo se borre.
    const entrada = api.iniciarSesion({ correo: 'maria@example.com', clave: 'secreta123' })
    await vi.advanceTimersByTimeAsync(5_000)
    await entrada
    expect(enOrden()).toEqual(['DELETE /sesion', 'DELETE /sesion', 'POST /sesion'])
    expect(pedidos[1].token).toBe('Token abc')
    expect(sesion.sesionGuardada().token).toBe('nuevo')
  })
})

describe('cómo se escribe cada pedido', () => {
  it('manda solo los filtros marcados', async () => {
    respuestas = [json(200, []), json(200, [])]
    const vacios = { categoria: null, abierto: false, distancia: null, precio: null, delivery: false }
    await api.buscarRestaurantes({ texto: '', ...vacios, orden: 'valoracion' })
    await api.buscarRestaurantes({ texto: 'piña', ...vacios, abierto: true, distancia: 2, orden: 'cercania' })
    expect(enOrden()).toEqual([
      'GET /restaurantes?orden=valoracion',
      'GET /restaurantes?q=pi%C3%B1a&abierto=1&distancia=2&orden=cercania',
    ])
  })

  it('no envía la ubicación sin permiso y, con permiso, la redondea a una cuadra', async () => {
    const { CENTRO_DE_BARINAS } = await import('./ubicacion.js')
    respuestas = [json(200, []), json(200, [])]
    await api.obtenerTop({ cantidad: 3, punto: CENTRO_DE_BARINAS })
    await api.obtenerTop({ cantidad: 3, punto: { lat: 8.6228712, lng: -70.2075349 } })
    expect(enOrden()).toEqual([
      'GET /restaurantes/top?cantidad=3',
      'GET /restaurantes/top?cantidad=3&lat=8.623&lng=-70.208',
    ])
  })

  it('cambia la coma por punto en las cantidades de una receta', async () => {
    respuestas = [json(200, {}), json(201, { id: 12 })]
    await api.publicarReceta({
      nombre: 'Arepa',
      ingredientes: [
        { nombre: 'Harina', cantidad: '1,5', unidad: 'tazas' },
        { nombre: 'Queso', cantidad: 'mucho', unidad: 'g' },
      ],
    })
    expect(pedidos[1].cuerpo.ingredientes.map(({ cantidad }) => cantidad)).toEqual(['1.50', 'mucho'])
  })

  it('marca los locales y la tasa de ejemplo, y ninguno real', async () => {
    respuestas = [
      json(200, [{ nombre: 'El Budare' }, { nombre: 'Pizzas Doña Luna' }]),
      json(200, { fecha: '2026-12-25', valor_bs: '500.00' }),
      json(200, { fecha: '2027-01-02', valor_bs: '512.00' }),
    ]
    const locales = await api.obtenerTop({ cantidad: 5 })
    expect(locales.map(({ es_ejemplo }) => es_ejemplo)).toEqual([false, true])
    expect((await api.obtenerTasa()).es_ejemplo).toBe(true)
    expect((await api.obtenerTasa()).es_ejemplo).toBe(false)
  })
})

describe('los paneles de gestión (RF-19 a RF-24)', () => {
  // La primera respuesta de cada POST que no se repite es la de /salud: «¿hay alguien?».
  const despierto = json(200, {})

  it('quien registra un local pasa a ser dueño también en la app', async () => {
    sesion.guardarSesion({ token: 'abc', usuario: MARIA })
    respuestas = [despierto, json(201, { id: 30 }), json(200, { ...MARIA, rol: 'DUEÑO' })]
    expect(await api.registrarLocal({ nombre: 'La Prueba' })).toEqual({ id: 30 })
    expect(enOrden()).toEqual(['GET /salud', 'POST /restaurantes', 'GET /sesion'])
    expect(sesion.sesionGuardada()).toEqual({ token: 'abc', usuario: { ...MARIA, rol: 'DUEÑO' } })
  })

  it('el reclamo lleva el mensaje con el que se comprueba', async () => {
    sesion.guardarSesion({ token: 'abc', usuario: MARIA })
    respuestas = [despierto, json(201, { id: 4 }), json(200, MARIA)]
    await api.reclamarLocal({ restaurante_id: 7, mensaje: 'Soy la encargada.' })
    expect(pedidos[1]).toMatchObject({
      metodo: 'POST',
      ruta: '/restaurantes/7/reclamos',
      cuerpo: { mensaje: 'Soy la encargada.' },
    })
  })

  it('agrega un plato con POST, lo cambia con PUT y envía el precio con punto', async () => {
    const plato = { restaurante_id: 7, nombre: 'Cachapa', precio_usd: '7,5', disponible: true }
    respuestas = [despierto, json(201, {}), json(200, {}), json(204)]
    await api.guardarPlato(plato)
    await api.guardarPlato({ ...plato, id: 90 })
    await api.quitarPlato({ id: 90, restaurante_id: 7 })
    expect(enOrden().slice(1)).toEqual([
      'POST /restaurantes/7/productos',
      'PUT /restaurantes/7/productos/90',
      'DELETE /restaurantes/7/productos/90',
    ])
    expect(pedidos[1].cuerpo).toEqual({ nombre: 'Cachapa', precio_usd: '7.50', disponible: true })
  })

  it('la foto viaja como archivo y el navegador pone la cabecera', async () => {
    respuestas = [despierto, json(201, [{ id: 1 }])]
    await api.subirFoto({ restaurante_id: 7, foto: new Blob(['x'], { type: 'image/jpeg' }) })
    const { metodo, ruta, tipo, cuerpo } = pedidos[1]
    expect(`${metodo} ${ruta}`).toBe('POST /restaurantes/7/fotos')
    expect(tipo).toBeUndefined()
    expect(cuerpo.get('foto').type).toBe('image/jpeg')
  })

  it('si falla el servicio de las fotos lo dice, en vez de creer que Render duerme', async () => {
    const detail = 'Por ahora no se pueden subir fotos. Inténtalo otra vez en un rato.'
    respuestas = [despierto, json(503, { detail })]
    await expect(api.subirFoto({ restaurante_id: 7, foto: new Blob(['x']) })).rejects.toThrow(detail)
  })

  it('un 503 sin explicación, como el de /salud sin base de datos, sí se reintenta', async () => {
    respuestas = [json(503, { base_de_datos: 'sin conexión' }), json(200, [])]
    const consulta = api.obtenerMisLocales()
    await vi.advanceTimersByTimeAsync(2_000)
    expect(await consulta).toEqual([])
  })

  it('aprueba, rechaza y modera diciendo el estado nuevo (Figuras 15 y 16)', async () => {
    respuestas = [json(200, {}), json(200, {}), json(200, {})]
    await api.cambiarEstadoDelLocal({ id: 9, estado: 'ACTIVO' })
    await api.cambiarEstadoDelReclamo({ id: 2, estado: 'APROBADO' })
    await api.cambiarEstadoDeLaResena({ id: 8, estado: 'EN_REVISION' })
    expect(pedidos.map(({ metodo, ruta, cuerpo }) => [metodo, ruta, cuerpo.estado])).toEqual([
      ['PUT', '/administracion/restaurantes/9/estado', 'ACTIVO'],
      ['PUT', '/administracion/reclamos/2/estado', 'APROBADO'],
      ['PUT', '/administracion/resenas/8/estado', 'EN_REVISION'],
    ])
  })

  it('si otro administrador decidió antes, avisa y pone la pantalla al día', async () => {
    const { versionActual } = await import('./cambios.js')
    const antes = versionActual()
    respuestas = [json(409, { detail: 'Ese reclamo ya fue revisado.' })]
    await expect(api.cambiarEstadoDelReclamo({ id: 2, estado: 'APROBADO' })).rejects.toThrow(
      'Ese reclamo ya fue revisado.',
    )
    expect(versionActual()).toBe(antes + 1)
  })

  it('la tasa del día se puede repetir, porque Django guarda una sola', async () => {
    respuestas = [sinRed, json(201, {})]
    const envio = api.registrarTasa({ valor_bs: '1.512,35' })
    await vi.advanceTimersByTimeAsync(2_000)
    await envio
    expect(enOrden()).toEqual(['POST /administracion/tasas', 'POST /administracion/tasas'])
    expect(pedidos[1].cuerpo).toEqual({ valor_bs: '1512.35' })
  })

  it('las categorías y los saludos se agregan sin id y se cambian con él', async () => {
    respuestas = [despierto, json(201, {}), json(200, {}), json(204), json(201, {}), json(200, {})]
    await api.guardarCategoria({ lista: 'recetas', nombre: 'Postres' })
    await api.guardarCategoria({ lista: 'recetas', id: 4, nombre: 'Dulces', usos: 2 })
    await api.quitarCategoria({ lista: 'restaurantes', id: 3 })
    await api.guardarRegion({ estado: 'Apure', saludo: '¡Épale!' })
    await api.guardarRegion({ id: 5, estado: 'Apure', saludo: '¡Hola!' })
    expect(enOrden().slice(1)).toEqual([
      'POST /administracion/categorias/recetas',
      'PUT /administracion/categorias/recetas/4',
      'DELETE /administracion/categorias/restaurantes/3',
      'POST /administracion/regiones',
      'PUT /administracion/regiones/5',
    ])
    expect(pedidos[2].cuerpo).toEqual({ nombre: 'Dulces' })
  })
})
