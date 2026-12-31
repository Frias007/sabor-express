import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { ContextoSesion } from '../../lib/sesion.js'
import Gestion from './Gestion.jsx'

// Aquí solo se prueba la puerta: quién pasa y quién no. Por eso las pantallas de adentro se
// cambian por un letrero, y así no hace falta un navegador ni una API.
vi.mock('./PanelDueno.jsx', () => ({ default: () => 'ADENTRO' }))
vi.mock('./PanelAdministrador.jsx', () => ({ default: () => 'ADENTRO' }))
vi.mock('./Registrar.jsx', () => ({ default: () => 'ADENTRO' }))
vi.mock('./ElegirPunto.jsx', () => ({ default: () => null }))

const DUENO = ['/dueno', '/dueno/horario', '/dueno/menu', '/dueno/resenas']
const ADMINISTRADOR = ['/administrador', '/administrador/reportes', '/administrador/contenido']

function entrar(ruta, rol) {
  const pantalla = renderToString(
    <ContextoSesion value={{ usuario: rol ? { rol } : null }}>
      <StaticRouter location={ruta}>
        <Gestion />
      </StaticRouter>
    </ContextoSesion>,
  )
  if (pantalla.includes('ADENTRO')) return 'entra'
  // Sin sesión no se dibuja nada: <Navigate> lleva a «Entra a tu cuenta».
  return pantalla.includes('Esta parte es solo para') ? 'sin permiso' : 'a iniciar sesión'
}

describe('cada rol solo entra a lo suyo (RNF-06)', () => {
  it.each([
    [null, 'a iniciar sesión', 'a iniciar sesión', 'a iniciar sesión'],
    ['USUARIO', 'entra', 'sin permiso', 'sin permiso'],
    ['DUEÑO', 'entra', 'entra', 'sin permiso'],
    ['ADMINISTRADOR', 'entra', 'sin permiso', 'entra'],
  ])('%s', (rol, registrar, dueno, administrador) => {
    expect(entrar('/registrar', rol)).toBe(registrar)
    for (const ruta of DUENO) expect(entrar(ruta, rol)).toBe(dueno)
    for (const ruta of ADMINISTRADOR) expect(entrar(ruta, rol)).toBe(administrador)
  })
})
