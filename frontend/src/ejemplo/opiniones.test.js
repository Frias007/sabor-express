import { beforeEach, describe, expect, it } from 'vitest'
import { CENTRO_DE_BARINAS as punto } from '../lib/ubicacion.js'
import { decidirResena, resenasReportadas, revisarResena } from './administradores.js'
import { obtenerRestaurante, resenasDe } from './cocina.js'
import { cerrarSesion, entrarComoEjemplo } from './cuentas.js'
import { buscarPorId, despensa, reponer } from './despensa.js'
import { confirmarVisita, dejarResena, reportarResena } from './opiniones.js'

const [MARIA, DUENO, ADMIN] = [2, 3, 1]
const entrar = (id) => entrarComoEjemplo({ id })
const local = (id) => obtenerRestaurante({ id, punto })

beforeEach(reponer)

describe('confirmar visita (RF-11)', () => {
  it('RN-01: requiere la sesión iniciada', () => {
    expect(() => confirmarVisita({ restaurante_id: 8 })).toThrow('Inicia sesión')
  })

  it('tocar dos veces el mismo día no crea dos visitas', () => {
    entrar(MARIA)
    const antes = despensa.visitas.length
    confirmarVisita({ restaurante_id: 8 })
    confirmarVisita({ restaurante_id: 8 })
    expect(despensa.visitas).toHaveLength(antes + 1)
  })
})

describe('dejar reseña (RF-12)', () => {
  const RESENA = { restaurante_id: 8, estrellas: 5, comentario: 'Sabroso.' }

  it('RN-02: sale verificada solo si hay una visita confirmada a ese local', () => {
    entrar(MARIA)
    expect(dejarResena(RESENA).visita_verificada).toBe(false)
    confirmarVisita({ restaurante_id: 12 })
    expect(dejarResena({ ...RESENA, restaurante_id: 12 }).visita_verificada).toBe(true)
  })

  it('recalcula la nota del local', () => {
    const antes = local(12)
    entrar(MARIA)
    dejarResena({ ...RESENA, restaurante_id: 12, estrellas: 1 })
    expect(local(12).total_resenas).toBe(antes.total_resenas + 1)
    expect(local(12).valoracion).toBeLessThan(antes.valoracion)
  })

  it('RNF-08: rechaza estrellas fuera de 1 a 5 y comentarios vacíos', () => {
    entrar(MARIA)
    for (const estrellas of [0, 6, 4.5, null]) {
      expect(() => dejarResena({ ...RESENA, estrellas })).toThrow()
    }
    expect(() => dejarResena({ ...RESENA, comentario: '   ' })).toThrow()
  })

  it('cada persona opina una sola vez por local', () => {
    entrar(MARIA)
    dejarResena(RESENA)
    expect(() => dejarResena(RESENA)).toThrow('Ya dejaste tu reseña')
  })

  it('RN-06: no acepta reseñas de un local Pendiente', () => {
    entrar(MARIA)
    expect(() => dejarResena({ ...RESENA, restaurante_id: 30 })).toThrow()
  })
})

describe('reportar y moderar (RF-13, RF-23 y Figura 16)', () => {
  const estado = (id) => buscarPorId('resenas', id).estado
  const reportar = () =>
    reportarResena({ resena_id: 3, motivo: 'ofensiva', detalle: 'Insulta al mesonero' })

  it('pasa por Publicada, Reportada, En revisión y Oculta', () => {
    entrar(MARIA)
    reportar()
    expect(estado(3)).toBe('REPORTADA')
    expect(() => reportar()).toThrow('Ya reportaste')
    expect(resenasDe({ id: 15 }).some(({ id }) => id === 3)).toBe(true)

    entrar(ADMIN)
    const reportada = resenasReportadas().find(({ id }) => id === 3)
    expect(reportada.reportes[0].motivo).toBe('Es ofensiva: Insulta al mesonero')
    expect(() => decidirResena({ id: 3, ocultar: true })).toThrow('Primero revisa')
    revisarResena({ id: 3 })
    expect(estado(3)).toBe('EN_REVISION')

    const antes = local(15).total_resenas
    decidirResena({ id: 3, ocultar: true })
    expect(estado(3)).toBe('OCULTA')
    // RN-04: la oculta ni se muestra ni cuenta.
    expect(local(15).total_resenas).toBe(antes - 1)
    expect(resenasDe({ id: 15 }).some(({ id }) => id === 3)).toBe(false)
  })

  it('si el reporte no procede, vuelve a Publicada y el reporte queda atendido', () => {
    entrar(ADMIN)
    revisarResena({ id: 4 })
    decidirResena({ id: 4, ocultar: false })
    expect(estado(4)).toBe('PUBLICADA')
    expect(resenasReportadas().map(({ id }) => id)).toEqual([10])
  })

  it('pide un motivo y no deja reportar la reseña propia', () => {
    entrar(MARIA)
    expect(() => reportarResena({ resena_id: 3, motivo: null })).toThrow()
    expect(() => reportarResena({ resena_id: 1, motivo: 'falsa' })).toThrow('tu propia reseña')
  })

  it('RNF-06: solo el administrador modera', () => {
    for (const id of [MARIA, DUENO]) {
      entrar(id)
      expect(() => resenasReportadas()).toThrow('no tiene permiso')
      expect(() => revisarResena({ id: 4 })).toThrow('no tiene permiso')
    }
    cerrarSesion()
    expect(() => revisarResena({ id: 4 })).toThrow('Inicia sesión')
  })
})

describe('datos de ejemplo coherentes', () => {
  it('los locales reales no tienen reseñas, reclamos ni dueño inventado', () => {
    for (const { id, dueno_id } of despensa.restaurantes.filter((fila) => !fila.es_ejemplo)) {
      expect(dueno_id).toBeNull()
      expect(resenasDe({ id })).toEqual([])
      expect(despensa.reclamos.some(({ restaurante_id }) => restaurante_id === id)).toBe(false)
    }
  })

  it('cada reseña reportada tiene su reporte pendiente', () => {
    entrar(ADMIN)
    for (const { reportes } of resenasReportadas()) expect(reportes.length).toBeGreaterThan(0)
  })
})
