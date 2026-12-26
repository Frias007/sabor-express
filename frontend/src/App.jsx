import { Route, Routes } from 'react-router'
import Marco from './componentes/Marco.jsx'
import Inicio from './paginas/Inicio.jsx'
import MuyPronto from './paginas/MuyPronto.jsx'
import NoEncontrada from './paginas/NoEncontrada.jsx'
import ComoLlegar from './paginas/restaurantes/ComoLlegar.jsx'
import Menu from './paginas/restaurantes/Menu.jsx'
import Perfil from './paginas/restaurantes/Perfil.jsx'
import Resenas from './paginas/restaurantes/Resenas.jsx'
import Restaurante from './paginas/restaurantes/Restaurante.jsx'
import Resultados from './paginas/restaurantes/Resultados.jsx'
import Top from './paginas/restaurantes/Top.jsx'

// El mapa de pantallas de la Figura 20: qué dirección muestra cada pantalla.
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

        {/* Llegan en el siguiente hilo de la Fase 1. */}
        <Route path="recetas" element={<MuyPronto seccion="recetas" />} />
        <Route path="cuenta" element={<MuyPronto seccion="cuenta" />} />

        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  )
}
