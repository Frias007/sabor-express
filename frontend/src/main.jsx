import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.jsx'
import ProveedorSesion from './componentes/ProveedorSesion.jsx'
import ProveedorUbicacion from './componentes/ProveedorUbicacion.jsx'
import { revisarSiSeActualizo, vigilarVersion } from './lib/version.js'
import './estilos.css'

// Antes de dibujar: así el aviso «Sabor Express se actualizó» ya sabe si debe salir.
if (import.meta.env.PROD) revisarSiSeActualizo()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ProveedorSesion>
        <ProveedorUbicacion>
          <App />
        </ProveedorUbicacion>
      </ProveedorSesion>
    </BrowserRouter>
  </StrictMode>,
)

// Con esto la app se instala bien y abre aunque no haya internet (RNF-03). Al programar no
// se usa, porque guardaría versiones viejas.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Si el navegador no lo permite, por ejemplo en modo privado, la app funciona igual.
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

// Si se publica una versión nueva con la app abierta, aparece el botón «Actualizar».
if (import.meta.env.PROD) vigilarVersion()
