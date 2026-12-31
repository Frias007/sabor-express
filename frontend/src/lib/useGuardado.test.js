import { describe, expect, it } from 'vitest'
import { estadoDelBoton } from './useGuardado.js'

const boton = (datos) => {
  const { texto, apagado } = estadoDelBoton({ texto: 'Guardar plato', ...datos })
  return `${texto} · ${apagado ? 'apagado' : 'activo'}`
}

describe('el botón de guardar de los paneles', () => {
  const sinCambios = { hayCambios: false, existe: true }
  const conCambios = { hayCambios: true, existe: true }

  it('dice si está guardado, si hay cambios o si está guardando', () => {
    expect(boton({ guardado: sinCambios })).toBe('Guardado ✓ · apagado')
    expect(boton({ guardado: conCambios })).toBe('Guardar plato · activo')
    expect(boton({ guardado: conCambios, enviando: true })).toBe('Guardando… · apagado')
  })

  it('si el servidor duerme, lo dice', () => {
    const espera = { guardado: conCambios, enviando: true, despertando: true }
    expect(boton(espera)).toBe('Despertando el servidor… · apagado')
  })

  it('algo nuevo y vacío no dice «Guardado», porque todavía no existe', () => {
    expect(boton({ guardado: { hayCambios: false, existe: false } })).toBe('Guardar plato · apagado')
  })

  it('un envío de una sola vez sigue siempre activo', () => {
    expect(boton({})).toBe('Guardar plato · activo')
    expect(boton({ enviando: true })).toBe('Un momento… · apagado')
  })
})
