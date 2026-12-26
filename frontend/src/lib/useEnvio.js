import { useState } from 'react'

/**
 * Envía un formulario a la ventanilla y recuerda cómo salió.
 *
 * «pedir» es una función de api.js. enviar() responde { ok, datos }. Si algo no
 * pasó la revisión, «errores» trae un mensaje por campo y «error», el general.
 */
export function useEnvio(pedir) {
  const [estado, setEstado] = useState({ enviando: false, error: null })

  const enviar = async (pedido) => {
    setEstado({ enviando: true, error: null })
    try {
      const datos = await pedir(pedido)
      setEstado({ enviando: false, error: null })
      return { ok: true, datos }
    } catch (error) {
      setEstado({ enviando: false, error })
      return { ok: false }
    }
  }

  return {
    enviar,
    enviando: estado.enviando,
    errores: estado.error?.campos ?? {},
    error: estado.error?.message ?? null,
  }
}
