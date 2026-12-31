import { Route, Routes } from 'react-router'
import SoloPara from '../../componentes/SoloPara.jsx'
import NoEncontrada from '../NoEncontrada.jsx'
import AprobarLocales from './AprobarLocales.jsx'
import DatosDelLocal from './DatosDelLocal.jsx'
import DeMuestra from './DeMuestra.jsx'
import GestionarContenido from './GestionarContenido.jsx'
import HorarioDelLocal from './HorarioDelLocal.jsx'
import MenuDelLocal from './MenuDelLocal.jsx'
import ModerarResenas from './ModerarResenas.jsx'
import PanelAdministrador from './PanelAdministrador.jsx'
import PanelDueno from './PanelDueno.jsx'
import Registrar from './Registrar.jsx'
import ResenasDelLocal from './ResenasDelLocal.jsx'

/**
 * Sección Gestión de la Figura 20. Pide una cuenta; mientras los paneles sean una muestra,
 * no miran el rol de la persona. En el Hilo 10, cada uno será solo para el suyo (RNF-06).
 */
export default function Gestion() {
  return (
    <Routes>
      <Route element={<SoloPara />}>
        <Route element={<DeMuestra roles={['USUARIO', 'DUEÑO']} />}>
          <Route path="registrar" element={<Registrar />} />
        </Route>
        <Route element={<DeMuestra roles={['DUEÑO']} />}>
          <Route path="dueno" element={<PanelDueno />}>
            <Route index element={<DatosDelLocal />} />
            <Route path="horario" element={<HorarioDelLocal />} />
            <Route path="menu" element={<MenuDelLocal />} />
            <Route path="resenas" element={<ResenasDelLocal />} />
          </Route>
        </Route>
        <Route element={<DeMuestra roles={['ADMINISTRADOR']} />}>
          <Route path="administrador" element={<PanelAdministrador />}>
            <Route index element={<AprobarLocales />} />
            <Route path="reportes" element={<ModerarResenas />} />
            <Route path="contenido" element={<GestionarContenido />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NoEncontrada />} />
    </Routes>
  )
}
