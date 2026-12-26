// Tabla restaurante (Figura 22), con el campo telefono aprobado por Jhonny.
//
// Los locales son inventados. Los teléfonos empiezan por 0273-000, que no existe,
// para no llamar a nadie por error. Las ubicaciones son aproximadas.
export const restaurantes = [
  {
    id: 3,
    nombre: 'Arepera El Samán',
    descripcion:
      'Arepas asadas y fritas a cualquier hora, con rellenos bien resueltos y jugos naturales. Un clásico para después de la fiesta o antes del trabajo.',
    direccion: 'Av. Cuatricentenaria, frente a la plaza',
    ubicacion: { lat: 8.6202, lng: -70.2241 },
    telefono: '0273-000-0003',
    ofrece_delivery: true,
    estado: 'ACTIVO',
    dueno_id: 5,
  },
  {
    id: 7,
    nombre: 'Parrilla El Estero',
    descripcion:
      'Carne en vara y parrilla llanera servida en tabla, con yuca, ensalada y guasacaca. Mesas al aire libre para venir en familia.',
    direccion: 'Av. Los Llanos, vía al aeropuerto',
    ubicacion: { lat: 8.6097, lng: -70.2228 },
    telefono: '0273-000-0007',
    ofrece_delivery: false,
    estado: 'ACTIVO',
    dueno_id: 6,
  },
  {
    id: 8,
    nombre: 'El Fogón de la Abuela',
    descripcion:
      'Comida de casa, cocinada a leña: pabellón, pisillo y sopas los fines de semana. El menú sale temprano y se acaba rápido.',
    direccion: 'Calle Camejo, casco central',
    ubicacion: { lat: 8.6287, lng: -70.2059 },
    telefono: '0273-000-0008',
    ofrece_delivery: true,
    estado: 'ACTIVO',
    dueno_id: 7,
  },
  {
    id: 11,
    nombre: 'La Esquina del Llano',
    descripcion:
      'Hamburguesas a la plancha y perros con todo, hasta la madrugada. Pan suave, papas crujientes y salsas de la casa.',
    direccion: 'Av. Agustín Codazzi, esquina con la calle 5',
    ubicacion: { lat: 8.6178, lng: -70.2012 },
    telefono: '0273-000-0011',
    ofrece_delivery: true,
    estado: 'ACTIVO',
    dueno_id: 8,
  },
  {
    id: 12,
    nombre: 'Pizzas Doña Luna',
    descripcion:
      'Pizzas de masa gruesa hechas en horno de casa. Abrió hace poco y ya está dando de qué hablar en la urbanización.',
    direccion: 'Urb. Alto Barinas Norte, calle principal',
    ubicacion: { lat: 8.6118, lng: -70.2424 },
    telefono: '0273-000-0012',
    ofrece_delivery: false,
    estado: 'ACTIVO',
    dueno_id: 9,
  },
  {
    id: 15,
    nombre: 'Pizzería La Llanera',
    descripcion:
      'Pizzas a la leña con masa delgada y queso llanero. El sitio preferido de las familias para cenar los viernes.',
    direccion: 'Av. 23 de Enero',
    ubicacion: { lat: 8.6129, lng: -70.2203 },
    telefono: '0273-000-0015',
    ofrece_delivery: true,
    estado: 'ACTIVO',
    dueno_id: 10,
  },
  {
    id: 18,
    nombre: 'Café Araguaney',
    descripcion:
      'Café venezolano recién colado, tortas del día y golfeados calientes. Tranquilo para conversar o estudiar un rato.',
    direccion: 'Av. Marqués del Pumar, a media cuadra de la plaza',
    ubicacion: { lat: 8.6331, lng: -70.2108 },
    telefono: '0273-000-0018',
    ofrece_delivery: false,
    estado: 'ACTIVO',
    dueno_id: 11,
  },
  {
    id: 21,
    nombre: 'El Bagre Dorado',
    descripcion:
      'Pescado de río frito o en coco, con tajadas y ensalada. Cerca del Santo Domingo, con sombra y brisa.',
    direccion: 'Sector La Ribereña, orilla del río',
    ubicacion: { lat: 8.6404, lng: -70.1962 },
    telefono: '0273-000-0021',
    ofrece_delivery: false,
    estado: 'ACTIVO',
    dueno_id: 12,
  },
  {
    id: 22,
    nombre: 'Cachapas La Maporita',
    descripcion:
      'Cachapas de maíz tierno hechas al momento, con queso de mano, cochino frito o las dos cosas.',
    direccion: 'Troncal 5, salida hacia Barinitas',
    ubicacion: { lat: 8.6471, lng: -70.2489 },
    telefono: '0273-000-0022',
    ofrece_delivery: false,
    estado: 'ACTIVO',
    dueno_id: 13,
  },
  {
    // Está aquí para comprobar RN-06: nadie debe verlo hasta que lo aprueben.
    id: 30,
    nombre: 'Hamburguesas Por Aprobar',
    descripcion: 'Restaurante recién registrado que espera la revisión del administrador.',
    direccion: 'Av. Industrial',
    ubicacion: { lat: 8.6105, lng: -70.2301 },
    telefono: '0273-000-0030',
    ofrece_delivery: true,
    estado: 'PENDIENTE',
    dueno_id: 14,
  },
]
