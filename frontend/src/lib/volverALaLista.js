/**
 * Al cambiar de tipo de comida estando abajo, la lista vuelve a su comienzo. Si el comienzo ya
 * está a la vista, no se mueve nada. «scroll-margin-top» deja libre lo que tapa la barra fija.
 */
export function volverALaLista(comienzo) {
  if (!comienzo) return
  const tapado = parseFloat(getComputedStyle(comienzo).scrollMarginTop)
  if (comienzo.getBoundingClientRect().top < tapado) comienzo.scrollIntoView({ block: 'start' })
}
