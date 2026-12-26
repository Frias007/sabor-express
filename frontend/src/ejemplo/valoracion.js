// Valoración ponderada de un restaurante (RF-03): promedio bayesiano.
//
// Es como empezar a cada local con 10 opiniones prestadas de 4 estrellas. Con
// una sola reseña pesan más las prestadas; con cien, casi ni se notan. Así, una
// reseña de 5 estrellas (4,09) no supera a cien de 4,7 (4,64).

const PROMEDIO_DE_PARTIDA = 4.0
const OPINIONES_PRESTADAS = 10

/** Cuántas reseñas hay de cada estrella. Las ocultas no cuentan (RN-04). */
export function contarEstrellas(resenas, anteriores = {}) {
  const conteo = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, ...anteriores }
  for (const { estrellas, estado } of resenas) {
    if (estado !== 'OCULTA') conteo[estrellas] += 1
  }
  return conteo
}

/** Recibe { 5: 80, 4: 15, … } y responde { valoracion, total }. */
export function calcularValoracion(conteo) {
  let total = 0
  let suma = 0
  for (const [estrellas, cantidad] of Object.entries(conteo)) {
    total += cantidad
    suma += Number(estrellas) * cantidad
  }
  const valoracion =
    (OPINIONES_PRESTADAS * PROMEDIO_DE_PARTIDA + suma) / (OPINIONES_PRESTADAS + total)
  return { valoracion, total }
}
