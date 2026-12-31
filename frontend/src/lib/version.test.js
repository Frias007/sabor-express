import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const pagina = (js, css = 'index-A1.css') => `<!doctype html><html><head>
<script type="module" crossorigin src="/assets/${js}"></script>
<link rel="stylesheet" crossorigin href="/assets/${css}"></head><body></body></html>`

const ABIERTA = pagina('index-A1.js')

describe('el aviso «Hay una versión nueva»', () => {
  let version
  let publicada

  beforeEach(async () => {
    vi.resetModules()
    version = await import('./version.js')
    publicada = ABIERTA
    vi.stubGlobal('document', { documentElement: { outerHTML: ABIERTA } })
    vi.stubGlobal('fetch', vi.fn(async () => new Response(publicada)))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('no aparece si la publicada es la misma', async () => {
    await version.revisarVersion()
    expect(fetch).toHaveBeenCalledOnce()
    expect(version.hayVersionNueva()).toBe(false)
  })

  it('aparece si cambió el programa o solo los estilos', async () => {
    publicada = pagina('index-B2.js')
    await version.revisarVersion()
    expect(version.hayVersionNueva()).toBe(true)
    expect(version.esOtraVersion(pagina('index-A1.js', 'index-B2.css'), version.archivosDe(ABIERTA))).toBe(true)
  })

  it('no confunde los archivos que se bajan al entrar a un panel con otra versión', async () => {
    document.documentElement.outerHTML = `${ABIERTA}<link rel="modulepreload" href="/assets/Gestion-C3.js">`
    await version.revisarVersion()
    expect(version.hayVersionNueva()).toBe(false)
  })

  it('sin internet, o si Netlify falla, no dice nada y revisa otra vez después', async () => {
    fetch.mockRejectedValueOnce(new TypeError('sin internet'))
    await version.revisarVersion(100_000)
    fetch.mockResolvedValueOnce(new Response(pagina('index-B2.js'), { status: 500 }))
    await version.revisarVersion(200_000)
    expect(version.hayVersionNueva()).toBe(false)
    publicada = pagina('index-B2.js')
    await version.revisarVersion(300_000)
    expect(version.hayVersionNueva()).toBe(true)
  })

  it('no pregunta más de una vez por minuto', async () => {
    await version.revisarVersion(100_000)
    await version.revisarVersion(130_000)
    expect(fetch).toHaveBeenCalledOnce()
    await version.revisarVersion(160_000)
    expect(fetch).toHaveBeenCalledTimes(2)
  })
})
