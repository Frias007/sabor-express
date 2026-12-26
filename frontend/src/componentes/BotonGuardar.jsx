import {
  IconBookmark,
  IconBookmarkFilled,
  IconHeart,
  IconHeartFilled,
} from '@tabler/icons-react'
import { useEnvio } from '../lib/useEnvio.js'
import BotonConCuenta from './BotonConCuenta.jsx'

const TIPOS = {
  favorito: {
    area: 'cuenta',
    vacio: IconHeart,
    lleno: IconHeartFilled,
    nombre: 'Favorito',
    motivo: 'Para guardar tus favoritos necesitas una cuenta.',
  },
  receta: {
    area: 'recetas',
    vacio: IconBookmark,
    lleno: IconBookmarkFilled,
    nombre: 'Guardar',
    nombreLleno: 'Guardada',
    motivo: 'Para guardar recetas necesitas una cuenta.',
  },
}

/** Guarda o quita un favorito (RF-14) o una receta (RF-17). */
export default function BotonGuardar({ tipo, guardado, accion, pedido }) {
  const { area, vacio, lleno, nombre, nombreLleno = nombre, motivo } = TIPOS[tipo]
  const { enviar } = useEnvio(accion)
  return (
    <BotonConCuenta
      motivo={motivo}
      area={area}
      variante="texto"
      Icono={guardado ? lleno : vacio}
      aria-pressed={guardado}
      onClick={() => enviar({ ...pedido, guardar: !guardado })}
      className="-mt-2 -mr-2"
    >
      {guardado ? nombreLleno : nombre}
    </BotonConCuenta>
  )
}
