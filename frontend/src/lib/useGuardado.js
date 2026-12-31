import { useState } from 'react'

const huella = (datos) => JSON.stringify(datos)

/**
 * Recuerda lo último que se guardó de un formulario, para saber si hay cambios. Si la persona
 * cambia algo y después lo deja como estaba, no hay nada que guardar.
 *
 * «existe» es falso en algo nuevo, como un plato por agregar: ahí todavía no hay nada guardado.
 */
export function useGuardado(inicial, existe = true) {
  const [ultimo, setUltimo] = useState(() => ({ huella: huella(inicial), existe }))
  return {
    comparar: (datos) => ({
      hayCambios: huella(datos) !== ultimo.huella,
      existe: ultimo.existe,
    }),
    /** Se anota lo que se envió: si la persona siguió escribiendo, eso aún falta por guardar. */
    anotar: (datos) => setUltimo({ huella: huella(datos), existe: true }),
  }
}

/**
 * Qué dice el botón de un formulario y si se puede tocar. Sin «guardado» es un envío de una
 * sola vez, como publicar una reseña, y el botón siempre está activo.
 */
export function estadoDelBoton({ texto, enviando, despertando, guardado }) {
  if (enviando) {
    const espera = guardado ? 'Guardando…' : 'Un momento…'
    return { texto: despertando ? 'Despertando el servidor…' : espera, apagado: true }
  }
  if (!guardado || guardado.hayCambios) return { texto, apagado: false }
  return { texto: guardado.existe ? 'Guardado ✓' : texto, apagado: true }
}
