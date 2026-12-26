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
import './estilos.css'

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
