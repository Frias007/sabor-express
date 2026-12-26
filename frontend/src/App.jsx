import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { Cargando } from './componentes/Datos.jsx'
import Marco from './componentes/Marco.jsx'
import SoloPara from './componentes/SoloPara.jsx'
import Entrar from './paginas/cuenta/Entrar.jsx'
import Guardados from './paginas/cuenta/Guardados.jsx'
import MiCuenta from './paginas/cuenta/MiCuenta.jsx'
import Salir from './paginas/cuenta/Salir.jsx'
import Inicio from './paginas/Inicio.jsx'
import NoEncontrada from './paginas/NoEncontrada.jsx'
import { CrearMiVersion, CrearReceta } from './paginas/recetas/CrearReceta.jsx'
import PorIngredientes from './paginas/recetas/PorIngredientes.jsx'
import Receta from './paginas/recetas/Receta.jsx'
import Recetas from './paginas/recetas/Recetas.jsx'
import ComoLlegar from './paginas/restaurantes/ComoLlegar.jsx'
import Menu from './paginas/restaurantes/Menu.jsx'
import Perfil from './paginas/restaurantes/Perfil.jsx'
import Resenas from './paginas/restaurantes/Resenas.jsx'
import Restaurante from './paginas/restaurantes/Restaurante.jsx'
import Resultados from './paginas/restaurantes/Resultados.jsx'
import Top from './paginas/restaurantes/Top.jsx'

// Los paneles se descargan solo cuando alguien entra a ellos: quien viene a buscar
// dónde comer no tiene que esperar por algo que no va a usar.
const Gestion = lazy(() => import('./paginas/gestion/Gestion.jsx'))

// El mapa de pantallas de la Figura 20: qué dirección muestra cada pantalla.
// <SoloPara> cuida las que piden cuenta o un rol.
export default function App() {
  return (
    <Routes>
      <Route element={<Marco />}>
        <Route index element={<Inicio />} />

        <Route path="top" element={<Top />} />
        <Route path="restaurantes" element={<Resultados />} />
        <Route path="restaurantes/:id" element={<Restaurante />}>
          <Route index element={<Perfil />} />
          <Route path="menu" element={<Menu />} />
          <Route path="resenas" element={<Resenas />} />
          <Route path="como-llegar" element={<ComoLlegar />} />
        </Route>

        <Route path="recetas" element={<Recetas />} />
        <Route path="recetas/ingredientes" element={<PorIngredientes />} />
        <Route path="recetas/:id" element={<Receta />} />

        <Route path="cuenta/entrar" element={<Entrar />} />
        <Route path="cuenta/registrarse" element={<Entrar registro />} />
        <Route path="cuenta/salir" element={<Salir />} />

        <Route element={<SoloPara />}>
          <Route path="recetas/nueva" element={<CrearReceta />} />
          <Route path="recetas/:id/version" element={<CrearMiVersion />} />
          <Route path="cuenta" element={<MiCuenta />} />
          <Route path="cuenta/guardados" element={<Guardados />} />
        </Route>

        <Route
          path="gestion/*"
          element={
            <Suspense fallback={<Cargando />}>
              <Gestion />
            </Suspense>
          }
        />

        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  )
}
