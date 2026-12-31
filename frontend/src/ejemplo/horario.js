// ¿Está abierto? Se calcula con las filas de horario_restaurante (Figura 15).
//
// La idea: ver la semana como un reloj de 10.080 minutos que empieza el lunes a
// las 00:00. Así, un turno de viernes 18:00 a 02:00 no necesita un caso
// especial: empieza en un minuto, dura 8 horas y puede cruzar la medianoche.

const DIA = 24 * 60
const SEMANA = 7 * DIA

const DIAS_EN_INGLES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// La hora que vale es la de Barinas, aunque el teléfono tenga otra zona.
const RELOJ_DE_BARINAS = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Caracas',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** "18:30" se convierte en 1110 minutos. */
function aMinutos(hora) {
  const [horas, minutos] = hora.split(':').map(Number)
  return horas * 60 + minutos
}

/** Da la vuelta al reloj de la semana: después del domingo viene el lunes. */
function vuelta(minutos) {
  return ((minutos % SEMANA) + SEMANA) % SEMANA
}

/** Convierte una fila en { inicio, duracion }, contados en minutos de la semana. */
function aTurno({ dia, abre, cierra }) {
  const apertura = aMinutos(abre)
  // Si cierra a la misma hora que abre, el turno dura las 24 horas.
  const duracion = (aMinutos(cierra) - apertura + DIA) % DIA || DIA
  return { inicio: dia * DIA + apertura, duracion }
}

/** Verdadero si algún turno empieza antes de que termine otro. */
export function turnosQueChocan(filas) {
  const turnos = filas.map(aTurno)
  return turnos.some((uno, i) =>
    turnos.some((otro, j) => i !== j && vuelta(otro.inicio - uno.inicio) < uno.duracion),
  )
}

/** Día (0 = lunes) y minuto del día en Barinas. */
export function momentoEnBarinas(fecha) {
  const partes = Object.fromEntries(
    RELOJ_DE_BARINAS.formatToParts(fecha).map(({ type, value }) => [type, value]),
  )
  return {
    dia: DIAS_EN_INGLES.indexOf(partes.weekday),
    minutos: Number(partes.hour) * 60 + Number(partes.minute),
  }
}

/**
 * Dice si el local está abierto y cuándo cambia.
 *
 * Responde { hoy, abierto, siempre, cambio }. "cambio" es la próxima hora de
 * cierre (si está abierto) o de apertura (si está cerrado): { hora, dia, en_dias }.
 */
export function estadoDelHorario(filas, fecha = new Date()) {
  const ahora = momentoEnBarinas(fecha)
  const hoy = ahora.dia
  const minutoActual = hoy * DIA + ahora.minutos

  const turnos = filas.map(aTurno)

  if (turnos.length === 0) {
    return { hoy, abierto: false, siempre: false, cambio: null, sin_horario: true }
  }

  const describir = (faltan) => {
    const minuto = vuelta(minutoActual + faltan)
    const enDias = Math.floor((ahora.minutos + faltan) / DIA)
    const horas = String(Math.floor((minuto % DIA) / 60)).padStart(2, '0')
    const minutos = String(minuto % 60).padStart(2, '0')
    return { hora: `${horas}:${minutos}`, dia: Math.floor(minuto / DIA), en_dias: enDias }
  }

  // Minutos que le quedan abierto, contando desde el momento "desde".
  const quedaAbierto = (desde) =>
    Math.max(
      0,
      ...turnos.map(({ inicio, duracion }) => duracion - vuelta(desde - inicio)),
    )

  let faltan = quedaAbierto(minutoActual)

  if (faltan === 0) {
    const proxima = Math.min(...turnos.map(({ inicio }) => vuelta(inicio - minutoActual)))
    return { hoy, abierto: false, siempre: false, cambio: describir(proxima) }
  }

  // Si otro turno empieza justo al terminar este, el local sigue abierto.
  while (faltan < SEMANA) {
    const extra = quedaAbierto(vuelta(minutoActual + faltan))
    if (extra === 0) return { hoy, abierto: true, siempre: false, cambio: describir(faltan) }
    faltan += extra
  }
  return { hoy, abierto: true, siempre: true, cambio: null }
}
