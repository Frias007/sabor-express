// Cómo se escriben los precios, las distancias, las fechas y las horas.

// Espacio que no se parte: evita que «6:00» quede en una línea y «p. m.» en otra.
export const NBSP = '\u00a0'

const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']

const decimales = (cantidad, minimo = cantidad) =>
  new Intl.NumberFormat('es-VE', {
    minimumFractionDigits: minimo,
    maximumFractionDigits: cantidad,
    useGrouping: 'always',
  })

const CON_DOS = decimales(2)
const CON_UNO = decimales(1)
const ENTERO = decimales(0)

/** 8 → «$8» y 7.5 → «$7,50». */
export function enDolares(precio) {
  const valor = Number(precio)
  return `$${(Number.isInteger(valor) ? ENTERO : CON_DOS).format(valor)}`
}

/** 4000 → «Bs 4.000,00». */
export const enBolivares = (monto) => `Bs${NBSP}${CON_DOS.format(monto)}`

/** 2.39 → «2,4 km». */
export const enKilometros = (km) => `${CON_UNO.format(Math.max(km, 0.1))}${NBSP}km`

/** 4.7 → «4,7». */
export const enEstrellas = (valoracion) => CON_UNO.format(valoracion)

export const contar = (cantidad, singular, plural = `${singular}s`) =>
  `${ENTERO.format(cantidad)} ${cantidad === 1 ? singular : plural}`

/** «2026-12-25» → «25 de diciembre de 2026», sin que la zona horaria cambie el día. */
export function enFecha(fecha) {
  return new Intl.DateTimeFormat('es-VE', { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${fecha.slice(0, 10)}T00:00:00Z`),
  )
}

/** De dónde salió la tasa y de qué día es: «Tasa BCV del 2 de enero de 2027». */
export function enTasa({ origen, fecha }) {
  if (origen === 'BCV') return `Tasa BCV del ${enFecha(fecha)}`
  if (origen === 'MANUAL') return `Tasa registrada por el equipo el ${enFecha(fecha)}`
  return `Tasa del ${enFecha(fecha)}`
}

/** La fecha de hoy en Venezuela, «2026-12-31», como la guarda Django. */
export const hoyEnVenezuela = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Caracas' }).format(new Date())

/** «+58 273-5526335» → «0273-5526335», como se marca dentro del país. */
export const enTelefono = (telefono) => telefono.replace(/^\+58\s*/, '0')

/** Enlace para llamar, con el código del país para que sirva desde cualquier parte. */
export const enlaceDeLlamada = (telefono) => `tel:${telefono.replace(/[^+\d]/g, '')}`

export const nombreDelDia = (dia) => DIAS[dia]

/** «18:30» → «6:30 p. m.». */
export function enHora(hora) {
  const [horas, minutos] = hora.split(':')
  const h = Number(horas)
  return `${h % 12 || 12}:${minutos}${NBSP}${h < 12 ? 'a' : 'p'}.${NBSP}m.`
}

/** «a las 6:00 p. m.», «a la 1:00 a. m.» o «a medianoche». */
function aLaHora(hora) {
  if (hora === '00:00') return 'a medianoche'
  const texto = enHora(hora)
  return `${texto.startsWith('1:') ? 'a la' : 'a las'} ${texto}`
}

/** Qué viene después de «Abierto» o «Cerrado». */
export function detalleDelHorario({ abierto, siempre, cambio }) {
  if (siempre) return 'las 24 horas'
  if (!cambio) return ''
  if (abierto) return `cierra ${aLaHora(cambio.hora)}`
  const cuando = ['', 'mañana '][cambio.en_dias] ?? `el ${nombreDelDia(cambio.dia)} `
  return `abre ${cuando}${aLaHora(cambio.hora)}`
}

/** Los siete días con sus turnos en texto; sin turnos, «Cerrado». */
export function horarioSemanal(filas) {
  return DIAS.map((nombre, dia) => {
    const turnos = filas
      .filter((fila) => fila.dia === dia)
      .toSorted((a, b) => a.abre.localeCompare(b.abre))
      .map(({ abre, cierra }) =>
        abre === cierra ? 'Las 24 horas' : `${enHora(abre)} a ${enHora(cierra)}`,
      )
    return { dia, nombre, turnos: turnos.length > 0 ? turnos : ['Cerrado'] }
  })
}

const LISTA = new Intl.ListFormat('es', { type: 'conjunction' })

/** ['huevo', 'leche'] → «huevo y leche». */
export const enLista = (palabras) => LISTA.format(palabras)

const CANTIDAD = new Intl.NumberFormat('es-VE', { maximumFractionDigits: 2 })
const FRACCIONES = { '0.25': '¼', '0.50': '½', '0.75': '¾' }
const EN_SINGULAR = {
  unidades: 'unidad',
  litros: 'litro',
  tazas: 'taza',
  cucharadas: 'cucharada',
  cucharaditas: 'cucharadita',
  pizcas: 'pizca',
  dientes: 'diente',
  ramas: 'rama',
}

/** ('0.50', 'tazas') → «½ taza», ('2.50', 'litros') → «2 ½ litros», ('600.00', 'g') → «600 g». */
export function enCantidad(cantidad, unidad) {
  const valor = Number(cantidad)
  const entero = Math.floor(valor)
  const fraccion = FRACCIONES[(valor - entero).toFixed(2)]
  const numero = fraccion ? [entero || '', fraccion].join(NBSP).trim() : CANTIDAD.format(valor)
  return `${numero}${NBSP}${valor <= 1 ? (EN_SINGULAR[unidad] ?? unidad) : unidad}`
}
