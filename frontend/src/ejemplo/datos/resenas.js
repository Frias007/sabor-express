// Tablas resena y respuesta (Figura 23). Las personas y los comentarios son
// inventados; María Pérez es la misma del diagrama de objetos (Figura 14).
//
// Solo los locales de ejemplo tienen reseñas. Los reales empiezan sin ninguna: nadie
// debe leer una opinión inventada sobre un negocio que existe.

/**
 * Reseñas más antiguas, solo contadas: { restaurante: { estrellas: cuántas } }.
 * Evita escribir cien comentarios de relleno y deja probar el promedio con
 * números reales. La API devolverá la cuenta completa.
 */
export const conteo_anterior = {
  8: { 5: 52, 4: 9, 3: 1, 2: 0, 1: 0 },
  15: { 5: 78, 4: 17, 3: 2, 2: 0, 1: 0 },
}

let siguiente = 1
const resena = (restaurante_id, autor, estrellas, fecha, comentario, extra = {}) => ({
  id: siguiente++,
  restaurante_id,
  autor,
  estrellas,
  fecha,
  comentario,
  visita_verificada: false,
  estado: 'PUBLICADA',
  respuesta: null,
  ...extra,
})

const VERIFICADA = { visita_verificada: true }

export const resenas = [
  resena(15, 'María Pérez', 5, '2026-11-14', '¡Buenísima!', VERIFICADA),
  resena(
    15,
    'José Gregorio M.',
    5,
    '2026-12-19',
    'La pizza llanera con carne mechada es otra cosa. Llegamos sin reservar y nos atendieron rapidito.',
    {
      ...VERIFICADA,
      respuesta: {
        texto: '¡Gracias, José Gregorio! La mechada la hacemos aquí mismo todos los días.',
        fecha: '2026-12-20',
      },
    },
  ),
  resena(
    15,
    'Yuleisy R.',
    4,
    '2026-12-12',
    'Muy rica la masa. El viernes en la noche se llena, vayan temprano.',
    VERIFICADA,
  ),
  resena(15, 'Luis Alfredo T.', 4, '2026-12-03', 'Buen sabor y buen precio. Faltó más queso en la mía.'),
  // Reseña oculta por el administrador: no se muestra ni cuenta (RN-04).
  resena(15, 'Cuenta anónima', 1, '2026-12-21', 'Comentario ofensivo de ejemplo.', {
    estado: 'OCULTA',
  }),
  resena(8, 'Carmen Elena S.', 5, '2026-12-20', 'El pabellón sabe a casa. La caraota viene en su punto.', VERIFICADA),
  resena(8, 'Rafael O.', 5, '2026-12-13', 'La sopa de picadillo del sábado levanta a cualquiera.', {
    ...VERIFICADA,
    respuesta: { texto: '¡Los esperamos este sábado, Rafael!', fecha: '2026-12-13' },
  }),
  resena(8, 'Daniela V.', 4, '2026-12-05', 'Todo rico, pero si llegas después de las dos ya no queda pisillo.'),
  // Una sola reseña de 5 estrellas: muestra para qué sirve el promedio bayesiano.
  resena(12, 'Gabriela N.', 5, '2026-12-18', 'Se nota que la hacen con cariño. ¡Vale la pena ir hasta allá!', VERIFICADA),
]
