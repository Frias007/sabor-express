import { describe, expect, it } from 'vitest'
import { estadoDelHorario } from './horario.js'

// Semana de prueba: del lunes 21 al domingo 27 de diciembre de 2026, hora de Barinas.
const DIAS = { lunes: 21, martes: 22, jueves: 24, viernes: 25, sabado: 26, domingo: 27 }
const el = (dia, hora) => new Date(`2026-12-${DIAS[dia]}T${hora}:00-04:00`)
const turno = (dia, abre, cierra) => ({ dia, abre, cierra })

describe('horario normal', () => {
  const filas = [turno(4, '11:00', '15:00')]

  it('abre a la hora exacta y cierra a la hora exacta', () => {
    expect(estadoDelHorario(filas, el('viernes', '10:59')).abierto).toBe(false)
    expect(estadoDelHorario(filas, el('viernes', '11:00')).abierto).toBe(true)
    expect(estadoDelHorario(filas, el('viernes', '14:59')).abierto).toBe(true)
    expect(estadoDelHorario(filas, el('viernes', '15:00')).abierto).toBe(false)
  })

  it('dice cuándo cierra y cuándo vuelve a abrir', () => {
    expect(estadoDelHorario(filas, el('viernes', '12:00')).cambio).toEqual({
      hora: '15:00',
      dia: 4,
      en_dias: 0,
    })
    expect(estadoDelHorario(filas, el('jueves', '20:00')).cambio).toEqual({
      hora: '11:00',
      dia: 4,
      en_dias: 1,
    })
    // Recién cerró: el próximo turno es el del viernes siguiente.
    expect(estadoDelHorario(filas, el('viernes', '15:00')).cambio.en_dias).toBe(7)
  })
})

describe('local que cierra después de medianoche', () => {
  const filas = [turno(4, '18:00', '02:00')]

  it('sigue abierto en la madrugada del día siguiente', () => {
    expect(estadoDelHorario(filas, el('viernes', '23:59')).abierto).toBe(true)
    expect(estadoDelHorario(filas, el('sabado', '00:00')).abierto).toBe(true)
    expect(estadoDelHorario(filas, el('sabado', '01:59')).abierto).toBe(true)
    expect(estadoDelHorario(filas, el('sabado', '02:00')).abierto).toBe(false)
  })

  it('no aparece abierto en la madrugada de su propio día', () => {
    expect(estadoDelHorario(filas, el('viernes', '01:00')).abierto).toBe(false)
  })

  it('pasa bien del domingo al lunes', () => {
    const domingo = [turno(6, '18:00', '02:00')]
    expect(estadoDelHorario(domingo, el('lunes', '01:00')).abierto).toBe(true)
    expect(estadoDelHorario(domingo, el('lunes', '02:00')).abierto).toBe(false)
  })

  it('acepta cerrar justo a medianoche', () => {
    const filas = [turno(4, '18:00', '00:00')]
    expect(estadoDelHorario(filas, el('viernes', '23:59')).abierto).toBe(true)
    expect(estadoDelHorario(filas, el('sabado', '00:00')).abierto).toBe(false)
  })
})

describe('casos especiales', () => {
  it('con dos turnos, cierra en el medio', () => {
    const filas = [turno(4, '11:00', '15:00'), turno(4, '18:00', '21:00')]
    const enLaTarde = estadoDelHorario(filas, el('viernes', '16:00'))
    expect(enLaTarde.abierto).toBe(false)
    expect(enLaTarde.cambio).toEqual({ hora: '18:00', dia: 4, en_dias: 0 })
    expect(estadoDelHorario(filas, el('viernes', '19:00')).abierto).toBe(true)
  })

  it('reconoce el local que abre las 24 horas todos los días', () => {
    const filas = [0, 1, 2, 3, 4, 5, 6].map((dia) => turno(dia, '00:00', '00:00'))
    expect(estadoDelHorario(filas, el('martes', '03:30'))).toMatchObject({
      abierto: true,
      siempre: true,
    })
  })

  it('si solo abre 24 horas un día, dice cuándo cierra', () => {
    const filas = [turno(5, '00:00', '00:00')]
    expect(estadoDelHorario(filas, el('sabado', '10:00'))).toMatchObject({
      abierto: true,
      siempre: false,
      cambio: { hora: '00:00', dia: 6, en_dias: 1 },
    })
  })

  it('sin filas, está cerrado', () => {
    expect(estadoDelHorario([], el('viernes', '12:00'))).toMatchObject({
      abierto: false,
      cambio: null,
    })
  })

  it('usa la hora de Barinas aunque el equipo esté en otra zona', () => {
    // 03:00 UTC del sábado son las 11 de la noche del viernes en Barinas.
    const filas = [turno(4, '22:00', '23:30')]
    expect(estadoDelHorario(filas, new Date('2026-12-26T03:00:00Z'))).toMatchObject({
      hoy: 4,
      abierto: true,
    })
  })
})
