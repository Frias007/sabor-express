// Tabla restaurante (Figura 22), con el campo telefono aprobado por Jhonny.

/** Locales reales de Barinas, recopilados por Jhonny en diciembre de 2026. */
const reales = [
  {
    id: 1,
    nombre: 'El Budare',
    descripcion:
      'Restaurante y pizzería con desayunos criollos, pizzas familiares, pollo a la broaster y combos para compartir.',
    direccion: 'Calle Mérida',
    ubicacion: { lat: 8.628595, lng: -70.215597 },
    telefono: '+58 273-5526335',
    ofrece_delivery: true,
    estado: 'ACTIVO',
    dueno_id: null,
  },
  {
    id: 2,
    nombre: 'La Cachamita Dorada',
    descripcion:
      'Comida criolla llanera: cachama y pescados de río, carne y lechón en vara, cachapas y desayunos.',
    direccion: 'Av. Marquitos con calle Capri, C.C. Espacio Vivo, diagonal a Miami Pizza',
    ubicacion: { lat: 8.616646, lng: -70.250063 },
    telefono: '+58 412-7664823',
    ofrece_delivery: false,
    estado: 'ACTIVO',
    dueno_id: null,
  },
  {
    id: 3,
    nombre: 'La Cascada',
    descripcion:
      'Pizzería y carnes: pizzas sencillas y especiales, parrillas, pescados y mariscos, pastas y batidos.',
    direccion: 'Av. 23 de Enero',
    ubicacion: { lat: 8.628866, lng: -70.216214 },
    telefono: '+58 424-5062521',
    ofrece_delivery: true,
    estado: 'ACTIVO',
    dueno_id: null,
  },
  {
    id: 4,
    nombre: 'Ahumados Restaurant',
    descripcion:
      'Carnes y cerdo ahumados, cachapas, pescados, hamburguesas, sopas y cócteles.',
    direccion: 'Av. Los Toros, a 100 m del Club Español',
    ubicacion: { lat: 8.619023, lng: -70.248287 },
    telefono: '+58 414-3518281',
    ofrece_delivery: false,
    estado: 'ACTIVO',
    dueno_id: null,
  },
  {
    id: 5,
    nombre: 'El Pollo Dorado',
    descripcion:
      'Pollo a la brasa y crispy, pizzas, parrillas y comida criolla.',
    direccion: 'Av. Andrés Bello con calle Suiza, al lado del C.C. Cima, Alto Barinas',
    ubicacion: { lat: 8.613569, lng: -70.24947 },
    telefono: '+58 412-6726580',
    ofrece_delivery: false,
    estado: 'ACTIVO',
    dueno_id: null,
  },
]

/**
 * Locales inventados: sirven para mostrar las estrellas y el Top sin inventarle
 * reseñas a un local real. «es_ejemplo» existe solo en el prototipo y les pone la
 * etiqueta «Ejemplo». Sus teléfonos (273-000…) tampoco son reales. «dueno_id» apunta
 * a la tabla usuario; null significa que nadie lo ha reclamado todavía (RF-19).
 */
const de_ejemplo = [
  {
    id: 8,
    nombre: 'El Fogón de la Abuela',
    descripcion:
      'Comida de casa, cocinada a leña: pabellón, pisillo y sopas los fines de semana. El menú sale temprano y se acaba rápido.',
    direccion: 'Calle Camejo, casco central',
    ubicacion: { lat: 8.6287, lng: -70.2059 },
    telefono: '+58 273-0000008',
    ofrece_delivery: true,
    estado: 'ACTIVO',
    dueno_id: 4,
    es_ejemplo: true,
  },
  {
    id: 12,
    nombre: 'Pizzas Doña Luna',
    descripcion:
      'Pizzas de masa gruesa hechas en horno de casa. Abrió hace poco y ya está dando de qué hablar en la urbanización.',
    direccion: 'Urb. Alto Barinas Norte, calle principal',
    ubicacion: { lat: 8.6118, lng: -70.2424 },
    telefono: '+58 273-0000012',
    ofrece_delivery: false,
    estado: 'ACTIVO',
    dueno_id: null,
    es_ejemplo: true,
  },
  {
    id: 15,
    nombre: 'Pizzería La Llanera',
    descripcion:
      'Pizzas a la leña con masa delgada y queso llanero. El sitio preferido de las familias para cenar los viernes.',
    direccion: 'Av. 23 de Enero',
    ubicacion: { lat: 8.6129, lng: -70.2203 },
    telefono: '+58 273-0000015',
    ofrece_delivery: true,
    estado: 'ACTIVO',
    dueno_id: 3,
    es_ejemplo: true,
  },
  {
    // Está aquí para comprobar RN-06: nadie debe verlo hasta que lo aprueben.
    id: 30,
    nombre: 'Hamburguesas Por Aprobar',
    descripcion: 'Restaurante recién registrado que espera la revisión del administrador.',
    direccion: 'Av. Industrial',
    ubicacion: { lat: 8.6105, lng: -70.2301 },
    telefono: '+58 273-0000030',
    ofrece_delivery: true,
    estado: 'PENDIENTE',
    dueno_id: 5,
    es_ejemplo: true,
  },
]

export const restaurantes = [...reales, ...de_ejemplo]
