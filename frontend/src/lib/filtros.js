// Los filtros viven en la dirección de la página (por ejemplo, ?q=pizza&abierto=1).
// Así, al volver atrás o compartir el enlace, la búsqueda queda igual.

export const DISTANCIAS = [
  { valor: 2, nombre: 'Hasta 2 km' },
  { valor: 5, nombre: 'Hasta 5 km' },
]

export const PRECIOS = [
  { valor: 'hasta-10', nombre: 'Hasta $10' },
  { valor: '10-a-15', nombre: 'De $10 a $15' },
  { valor: 'mas-de-15', nombre: 'Más de $15' },
]

export const ORDENES = [
  { valor: 'valoracion', nombre: 'Mejor valorados' },
  { valor: 'cercania', nombre: 'Más cercanos' },
]

const FILTROS = ['categoria', 'abierto', 'distancia', 'precio', 'delivery']

const siExiste = (opciones, valor) =>
  opciones.find((opcion) => String(opcion.valor) === valor)?.valor ?? null

/** Convierte la dirección en un pedido para la ventanilla e ignora lo que no conoce. */
export function leerFiltros(parametros) {
  return {
    texto: parametros.get('q') ?? '',
    categoria: Number(parametros.get('categoria')) || null,
    abierto: parametros.get('abierto') === '1',
    distancia: siExiste(DISTANCIAS, parametros.get('distancia')),
    precio: siExiste(PRECIOS, parametros.get('precio')),
    delivery: parametros.get('delivery') === '1',
    orden: siExiste(ORDENES, parametros.get('orden')) ?? 'valoracion',
  }
}

export const cuantosFiltros = (filtros) =>
  FILTROS.filter((nombre) => filtros[nombre]).length

/** Copia de la dirección con un cambio. Un valor vacío quita ese dato. */
export function conCambio(parametros, nombre, valor) {
  const nuevos = new URLSearchParams(parametros)
  if (valor) nuevos.set(nombre, valor === true ? '1' : valor)
  else nuevos.delete(nombre)
  return nuevos
}

export function sinFiltros(parametros) {
  const nuevos = new URLSearchParams(parametros)
  for (const nombre of FILTROS) nuevos.delete(nombre)
  return nuevos
}
