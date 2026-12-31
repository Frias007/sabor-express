import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const INICIALES = [
  '/',
  '/manifest.webmanifest',
  '/icono.svg',
  '/icono-180.png',
  '/icono-192.png',
  '/icono-512.png',
]

/**
 * Prepara el service worker al publicar: le escribe la lista de archivos de la app. Los de
 * assets/ cambian de nombre cada vez que cambia su contenido, así que no se puede a mano.
 */
function appInstalable() {
  return {
    name: 'app-instalable',
    apply: 'build',
    generateBundle(_, paquete) {
      const publicados = Object.keys(paquete)
        .filter((nombre) => /^assets\/.+\.(js|css|woff2)$/.test(nombre))
        .map((nombre) => `/${nombre}`)
      const archivos = [...INICIALES, ...publicados]
      const programa = readFileSync(new URL('./src/sw.js', import.meta.url), 'utf8')
      const version = createHash('sha256')
        .update(JSON.stringify(archivos) + programa)
        .digest('hex')
        .slice(0, 8)
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `self.__APP__ = ${JSON.stringify({ version, archivos })}\n${programa}`,
      })
    },
  }
}

// Vite es quien prepara los archivos: en desarrollo los sirve al momento y, al
// publicar, los junta y los reduce dentro de la carpeta dist/.
export default defineConfig({
  plugins: [react(), tailwindcss(), appInstalable()],
  server: {
    // Solo al programar: «/api» llega al Django de esta misma computadora.
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (ruta) => ruta.replace(/^\/api/, ''),
      },
    },
  },
})
