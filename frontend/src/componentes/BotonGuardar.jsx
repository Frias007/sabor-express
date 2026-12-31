import {
  IconBookmark,
  IconBookmarkFilled,
  IconHeart,
  IconHeartFilled,
} from '@tabler/icons-react'
import { useState } from 'react'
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

/**
 * Guarda o quita un favorito (RF-14) o una receta (RF-17). El corazón cambia al tocarlo,
 * sin esperar a Django; si algo falla, vuelve a como estaba.
 */
export default function BotonGuardar({ tipo, guardado: segunDjango, accion, pedido }) {
  const { area, vacio, lleno, nombre, nombreLleno = nombre, motivo } = TIPOS[tipo]
  const { enviar, enviando } = useEnvio(accion)
  const [elegido, setElegido] = useState(null)
  const guardado = elegido ?? segunDjango

  const alternar = async () => {
    setElegido(!guardado)
    const { ok } = await enviar({ ...pedido, guardar: !guardado })
    if (!ok) setElegido(null)
  }

  return (
    <BotonConCuenta
      motivo={motivo}
      area={area}
      variante="texto"
      Icono={guardado ? lleno : vacio}
      aria-pressed={guardado}
      onClick={alternar}
      disabled={enviando}
      className="-mt-2 -mr-2"
    >
      {guardado ? nombreLleno : nombre}
    </BotonConCuenta>
  )
}
