import { useState } from 'react'

/**
 * El mensaje de error de un campo, hasta que la persona lo corrige: si el valor
 * cambió después de que llegó el mensaje, ya no se muestra.
 */
export function useErrorVigente(error, valor) {
  const actual = String(valor)
  const [visto, setVisto] = useState({ error, valor: actual })
  if (visto.error !== error) setVisto({ error, valor: actual })
  return visto.valor === actual ? error : undefined
}
