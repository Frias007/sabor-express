// Tabla horario_restaurante: una fila por turno. dia: 0 = lunes … 6 = domingo.
const LUNES_A_DOMINGO = [0, 1, 2, 3, 4, 5, 6]

/** Repite un mismo turno en varios días, para no escribir cada fila a mano. */
const turno = (restaurante_id, dias, abre, cierra) =>
  dias.map((dia) => ({ restaurante_id, dia, abre, cierra }))

export const horario_restaurante = [
  // Locales reales.
  ...turno(1, LUNES_A_DOMINGO, '08:00', '23:30'), // El Budare
  ...turno(2, LUNES_A_DOMINGO, '07:00', '22:00'), // La Cachamita Dorada
  ...turno(3, LUNES_A_DOMINGO, '08:00', '23:30'), // La Cascada
  ...turno(4, [0, 1, 2, 3, 6], '11:00', '22:00'), // Ahumados Restaurant
  ...turno(4, [4, 5], '11:00', '23:00'),
  ...turno(5, LUNES_A_DOMINGO, '10:30', '23:00'), // El Pollo Dorado

  // Ejemplo · El Fogón de la Abuela: dos turnos al día; el domingo, solo almuerzo.
  ...turno(8, [1, 2, 3, 4, 5], '11:00', '15:00'),
  ...turno(8, [1, 2, 3, 4, 5], '18:00', '21:00'),
  ...turno(8, [6], '11:00', '16:00'),

  // Ejemplo · Pizzas Doña Luna: de miércoles a domingo.
  ...turno(12, [2, 3, 4, 5, 6], '17:00', '22:00'),

  // Ejemplo · Pizzería La Llanera: viernes y sábado cierra después de medianoche.
  ...turno(15, [0, 1, 2, 3, 6], '16:00', '23:00'),
  ...turno(15, [4, 5], '16:00', '01:00'),

  ...turno(30, LUNES_A_DOMINGO, '18:00', '23:00'),
]
