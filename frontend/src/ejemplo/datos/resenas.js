// Tablas visita, resena, respuesta y reporte (Figura 23). Las personas y los
// comentarios son inventados; la reseña de María Pérez es la de la Figura 14.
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

const resena = (id, restaurante_id, usuario_id, estrellas, fecha, comentario, extra = {}) => ({
  id,
  restaurante_id,
  usuario_id,
  estrellas,
  fecha,
  comentario,
  visita_verificada: false,
  estado: 'PUBLICADA',
  ...extra,
})

const VERIFICADA = { visita_verificada: true }

export const resenas = [
  resena(1, 15, 2, 5, '2026-11-14', '¡Buenísima!', VERIFICADA),
  resena(
    2,
    15,
    7,
    5,
    '2026-12-19',
    'La pizza llanera con carne mechada es otra cosa. Llegamos sin reservar y nos atendieron rapidito.',
    VERIFICADA,
  ),
  resena(
    3,
    15,
    8,
    4,
    '2026-12-12',
    'Muy rica la masa. El viernes en la noche se llena, vayan temprano.',
    VERIFICADA,
  ),
  // Reportada sin razón: sirve para mostrar un reporte que no procede (Figura 16).
  resena(4, 15, 9, 4, '2026-12-03', 'Buen sabor y buen precio. Faltó más queso en la mía.', {
    estado: 'REPORTADA',
  }),
  // Reseña oculta por el administrador: no se muestra ni cuenta (RN-04).
  resena(5, 15, 14, 1, '2026-12-21', 'Comentario ofensivo de ejemplo.', { estado: 'OCULTA' }),
  resena(6, 8, 10, 5, '2026-12-20', 'El pabellón sabe a casa. La caraota viene en su punto.', VERIFICADA),
  resena(7, 8, 11, 5, '2026-12-13', 'La sopa de picadillo del sábado levanta a cualquiera.', VERIFICADA),
  resena(8, 8, 12, 4, '2026-12-05', 'Todo rico, pero si llegas después de las dos ya no queda pisillo.'),
  // Una sola reseña de 5 estrellas: muestra para qué sirve el promedio bayesiano.
  resena(9, 12, 13, 5, '2026-12-18', 'Se nota que la hacen con cariño. ¡Vale la pena ir hasta allá!', VERIFICADA),
  // Reportada con razón: sirve para mostrar cómo se oculta una reseña falsa.
  resena(10, 8, 14, 1, '2026-12-22', 'Nunca he ido, pero seguro es malo. Mejor vayan a otro lado.', {
    estado: 'REPORTADA',
  }),
]

/** Cada reseña verificada tiene detrás una visita confirmada (RN-02). */
export const visitas = resenas
  .filter(({ visita_verificada }) => visita_verificada)
  .map(({ restaurante_id, usuario_id, fecha }, posicion) => ({
    id: posicion + 1,
    restaurante_id,
    usuario_id,
    fecha,
    confirmada: true,
  }))

export const respuestas = [
  {
    id: 1,
    resena_id: 2,
    texto: '¡Gracias, José Gregorio! La mechada la hacemos aquí mismo todos los días.',
    fecha: '2026-12-20',
  },
  { id: 2, resena_id: 7, texto: '¡Los esperamos este sábado, Rafael!', fecha: '2026-12-13' },
]

export const reportes = [
  {
    id: 1,
    resena_id: 10,
    usuario_id: 10,
    motivo: 'Es falsa: dice que nunca ha ido.',
    fecha: '2026-12-23',
    atendido: false,
  },
  {
    id: 2,
    resena_id: 4,
    usuario_id: 3,
    motivo: 'Es falsa: todas llevan el mismo queso.',
    fecha: '2026-12-04',
    atendido: false,
  },
]
