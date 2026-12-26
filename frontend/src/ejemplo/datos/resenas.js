// Tablas resena y respuesta (Figura 23). Las personas y los comentarios son
// inventados; María Pérez es la misma del diagrama de objetos (Figura 14).

/**
 * Reseñas más antiguas, solo contadas: { restaurante: { estrellas: cuántas } }.
 * Evita escribir cien comentarios de relleno y deja probar el promedio con
 * números reales. La API devolverá la cuenta completa.
 */
export const conteo_anterior = {
  3: { 5: 88, 4: 41, 3: 12, 2: 3, 1: 2 },
  7: { 5: 61, 4: 14, 3: 4, 2: 1, 1: 0 },
  8: { 5: 52, 4: 9, 3: 1, 2: 0, 1: 0 },
  11: { 5: 34, 4: 30, 3: 14, 2: 5, 1: 3 },
  15: { 5: 78, 4: 17, 3: 2, 2: 0, 1: 0 },
  18: { 5: 26, 4: 11, 3: 2, 2: 0, 1: 0 },
  21: { 5: 15, 4: 12, 3: 5, 2: 2, 1: 1 },
  22: { 5: 39, 4: 16, 3: 3, 2: 1, 1: 0 },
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

  resena(7, 'Pedro Luis A.', 5, '2026-12-21', 'La carne en vara, jugosita. Fuimos ocho y salimos contentos.', VERIFICADA),
  resena(7, 'Mariángel C.', 4, '2026-12-08', 'Excelente parrilla. Lleven repelente si se sientan afuera.'),

  resena(3, 'Andreína G.', 5, '2026-12-24', 'Reina pepiada a las tres de la mañana, ¿qué más se puede pedir?', VERIFICADA),
  resena(3, 'Wilmer J.', 3, '2026-12-15', 'La arepa muy buena, pero ese día tardaron bastante.', {
    respuesta: {
      texto: 'Tienes razón, Wilmer. Ya sumamos una persona más en la plancha.',
      fecha: '2026-12-16',
    },
  }),
  resena(3, 'Kelly B.', 4, '2026-12-10', 'Los jugos son naturales de verdad.'),

  resena(11, 'Jesús David P.', 4, '2026-12-20', 'La doble con tocineta resuelve la madrugada.', VERIFICADA),
  resena(11, 'Oriana L.', 3, '2026-12-11', 'Sabrosa, aunque las papas llegaron frías por delivery.'),

  // Una sola reseña de 5 estrellas: muestra para qué sirve el promedio bayesiano.
  resena(12, 'Gabriela N.', 5, '2026-12-18', 'Se nota que la hacen con cariño. ¡Vale la pena ir hasta allá!', VERIFICADA),

  resena(18, 'Rosa Virginia D.', 5, '2026-12-22', 'El golfeado calientico con su queso y un marrón. No hace falta más.', VERIFICADA),
  resena(18, 'Néstor F.', 4, '2026-12-09', 'Buen café y se puede estudiar tranquilo.'),

  resena(21, 'Ana Teresa Q.', 5, '2026-12-13', 'El bagre en coco es para repetir.', VERIFICADA),
  resena(21, 'Félix M.', 3, '2026-11-29', 'La comida bien, pero no tienen punto de venta. Pregunten antes.'),

  resena(22, 'Zuleima H.', 5, '2026-12-19', 'Cachapa mixta gigante, comen dos personas.', VERIFICADA),
  resena(22, 'Orlando B.', 4, '2026-12-06', 'Parada obligada antes de subir a Barinitas.'),
]
