// Tabla horario_restaurante: una fila por turno. dia: 0 = lunes … 6 = domingo.
const LUNES_A_DOMINGO = [0, 1, 2, 3, 4, 5, 6]

/** Repite un mismo turno en varios días, para no escribir cada fila a mano. */
const turno = (restaurante_id, dias, abre, cierra) =>
  dias.map((dia) => ({ restaurante_id, dia, abre, cierra }))

export const horario_restaurante = [
  // Arepera El Samán: las 24 horas.
  ...turno(3, LUNES_A_DOMINGO, '00:00', '00:00'),

  // Parrilla El Estero: cierra los lunes.
  ...turno(7, [1, 2, 3], '12:00', '21:00'),
  ...turno(7, [4, 5, 6], '12:00', '23:00'),

  // El Fogón de la Abuela: dos turnos al día; el domingo, solo almuerzo.
  ...turno(8, [1, 2, 3, 4, 5], '11:00', '15:00'),
  ...turno(8, [1, 2, 3, 4, 5], '18:00', '21:00'),
  ...turno(8, [6], '11:00', '16:00'),

  // La Esquina del Llano: cierra después de medianoche.
  ...turno(11, [0, 1, 2, 3, 6], '18:00', '00:00'),
  ...turno(11, [4, 5], '18:00', '02:00'),

  // Pizzas Doña Luna: de miércoles a domingo.
  ...turno(12, [2, 3, 4, 5, 6], '17:00', '22:00'),

  // Pizzería La Llanera: viernes y sábado, hasta la 1 de la madrugada.
  ...turno(15, [0, 1, 2, 3, 6], '16:00', '23:00'),
  ...turno(15, [4, 5], '16:00', '01:00'),

  // Café Araguaney: cierra los domingos.
  ...turno(18, [0, 1, 2, 3, 4, 5], '07:00', '19:00'),

  // El Bagre Dorado: de jueves a domingo.
  ...turno(21, [3, 4, 5, 6], '11:00', '17:00'),

  // Cachapas La Maporita: todos los días.
  ...turno(22, LUNES_A_DOMINGO, '08:00', '20:00'),

  ...turno(30, LUNES_A_DOMINGO, '18:00', '23:00'),
]
