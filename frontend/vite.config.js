import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Vite es quien prepara los archivos: en desarrollo los sirve al momento y, al
// publicar, los junta y los reduce dentro de la carpeta dist/.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
