import { Route, Routes } from 'react-router'
import SoloPara from '../../componentes/SoloPara.jsx'
import NoEncontrada from '../NoEncontrada.jsx'
import AprobarLocales from './AprobarLocales.jsx'
import DatosDelLocal from './DatosDelLocal.jsx'
import GestionarContenido from './GestionarContenido.jsx'
import HorarioDelLocal from './HorarioDelLocal.jsx'
import MenuDelLocal from './MenuDelLocal.jsx'
import ModerarResenas from './ModerarResenas.jsx'
import PanelAdministrador from './PanelAdministrador.jsx'
import PanelDueno from './PanelDueno.jsx'
import Registrar from './Registrar.jsx'
import ResenasDelLocal from './ResenasDelLocal.jsx'

/**
 * Sección Gestión de la Figura 20. Cada panel es solo para su rol (RNF-06). Registrar un
 * local lo puede hacer cualquier cuenta: así es como alguien pasa a ser dueño (RF-19).
 */
export default function Gestion() {
  return (
    <Routes>
      <Route element={<SoloPara />}>
        <Route path="registrar" element={<Registrar />} />
      </Route>
      <Route element={<SoloPara rol="DUEÑO" />}>
        <Route path="dueno" element={<PanelDueno />}>
          <Route index element={<DatosDelLocal />} />
          <Route path="horario" element={<HorarioDelLocal />} />
          <Route path="menu" element={<MenuDelLocal />} />
          <Route path="resenas" element={<ResenasDelLocal />} />
        </Route>
      </Route>
      <Route element={<SoloPara rol="ADMINISTRADOR" />}>
        <Route path="administrador" element={<PanelAdministrador />}>
          <Route index element={<AprobarLocales />} />
          <Route path="reportes" element={<ModerarResenas />} />
          <Route path="contenido" element={<GestionarContenido />} />
        </Route>
      </Route>
      <Route path="*" element={<NoEncontrada />} />
    </Routes>
  )
}
