import { beforeEach, describe, expect, it } from 'vitest'
import { CENTRO_DE_BARINAS as punto } from '../lib/ubicacion.js'
import { misFavoritos } from './cocina.js'
import {
  cambiarFavorito,
  cerrarSesion,
  cuentasDeEjemplo,
  entrarComoEjemplo,
  iniciarSesion,
  obtenerSesion,
  registrarse,
} from './cuentas.js'
import { despensa, reponer } from './despensa.js'
import { leerDecimal } from './validar.js'

beforeEach(reponer)

const camposDe = (accion) => {
  try {
    accion()
  } catch (error) {
    return Object.keys(error.campos ?? {}).toSorted()
  }
  return []
}

const NUEVA = { nombre: 'Ana Rojas', correo: 'Ana@Example.com', clave: 'arepa-2026', region_id: 4 }

describe('registro e inicio de sesión (RF-10)', () => {
  it('crea la cuenta como USUARIO, entra y saluda según su región (RF-25)', () => {
    registrarse(NUEVA)
    expect(obtenerSesion()).toMatchObject({
      correo: 'ana@example.com',
      rol: 'USUARIO',
      region: { saludo: '¿Qué hubo, primo?' },
    })
    cerrarSesion()
    expect(obtenerSesion()).toBeNull()
    iniciarSesion({ correo: ' ANA@example.com', clave: 'arepa-2026' })
    expect(obtenerSesion().nombre).toBe('Ana Rojas')
  })

  it('nunca guarda la contraseña', () => {
    registrarse(NUEVA)
    expect(JSON.stringify(despensa)).not.toContain('arepa-2026')
  })

  it('dice qué dato hay que corregir', () => {
    expect(camposDe(() => registrarse({}))).toEqual(['clave', 'correo', 'nombre', 'region_id'])
    expect(camposDe(() => registrarse({ ...NUEVA, correo: 'ana@' }))).toEqual(['correo'])
    expect(camposDe(() => registrarse({ ...NUEVA, correo: 'maria@example.com' }))).toEqual(['correo'])
    expect(camposDe(() => iniciarSesion({ correo: 'nadie@example.com', clave: '12345678' }))).toEqual(
      ['correo'],
    )
    expect(obtenerSesion()).toBeNull()
  })

  it('ofrece una cuenta de ejemplo por cada rol', () => {
    expect(cuentasDeEjemplo().map(({ rol }) => rol)).toEqual(['USUARIO', 'DUEÑO', 'ADMINISTRADOR'])
    expect(() => entrarComoEjemplo({ id: 7 })).toThrow()
  })
})

describe('favoritos (RF-14)', () => {
  it('se guardan y se quitan, solo con la sesión iniciada', () => {
    expect(() => cambiarFavorito({ restaurante_id: 15, guardar: true })).toThrow('Inicia sesión')
    entrarComoEjemplo({ id: 2 })
    cambiarFavorito({ restaurante_id: 15, guardar: true })
    cambiarFavorito({ restaurante_id: 15, guardar: true })
    expect(misFavoritos({ punto }).map(({ id }) => id)).toEqual([8, 15])
    cambiarFavorito({ restaurante_id: 8, guardar: false })
    expect(misFavoritos({ punto }).map(({ id }) => id)).toEqual([15])
  })
})

describe('números escritos a mano (RNF-08)', () => {
  it.each([
    ['8', '8.00'],
    ['7,5', '7.50'],
    ['7.50', '7.50'],
    ['1.500,50', '1500.50'],
    ['0', null],
    ['-3', null],
    ['7,555', null],
    ['ocho', null],
    ['', null],
  ])('«%s» se lee como %s', (escrito, leido) => {
    expect(leerDecimal(escrito)).toBe(leido)
  })
})
