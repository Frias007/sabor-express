// Tabla producto (Figura 22). El precio llega como texto con dos decimales, igual
// que lo enviará Django, para no perder exactitud con el dinero.
const menu = (restaurante_id, platos) =>
  platos.map(([nombre, precio_usd, disponible = true], posicion) => ({
    id: restaurante_id * 100 + posicion,
    restaurante_id,
    nombre,
    precio_usd,
    disponible,
  }))

export const productos = [
  // Menús reales, de diciembre de 2026.
  // El Budare
  ...menu(1, [
    ['Arepa con 2 rellenos', '4.50'],
    ['Desayuno criollo (arepa con carne mechada, huevos revueltos, caraotas y queso + café grande)', '9.00'],
    ['Desayuno especial (arepa con carne mechada, huevos revueltos, caraotas, queso y tocineta + café grande)', '11.00'],
    ['Sándwich de jamón y queso (con lechuga, tomate y salsa)', '4.00'],
    ['Club house', '18.00'],
    ['Promo 9: pizza sencilla normal + refresco de vaso', '8.50'],
    ['Promo 8: pizza sencilla familiar + refresco 1,5 L', '18.00'],
    ['Promo 1: pizza al Budare familiar + refresco 1,5 L', '26.00'],
    ['Combo Kids: 2 piezas de pollo a la broaster, papas fritas y refresco de vaso', '10.00'],
    ['Combo Pack: 5 piezas de pollo a la broaster, ensalada, papas fritas y refresco 1 L', '17.00'],
  ]),
  // La Cachamita Dorada
  ...menu(2, [
    ['Desayuno criollo (2 arepas, huevo y queso, con carne, pollo o chigüire)', '8.00'],
    ['Empanada grande (carne, pollo, queso o chigüire)', '7.00'],
    ['Arepa rellena', '6.00'],
    ['Cachama frita, guisada o al vapor (con arroz, ensalada, yuca o tostones)', '15.00'],
    ['Res en vara, 1 kg (con ensalada, yuca o tostón)', '52.00'],
    ['Churrasco de solomo', '17.00'],
    ['Pollo frito (con arroz, yuca y ensalada)', '15.00'],
    ['Cachapa con queso de mano', '9.00'],
    ['Sopa de pescado', '8.00'],
    ['Papelón con limón, jarra de 1 L', '6.00'],
  ]),
  // La Cascada
  ...menu(3, [
    ['Pizza margarita mediana', '12.00'],
    ['Pizza La Cascada familiar (pollo, jamón, tocineta y pimentón)', '25.00'],
    ['Parrilla mixta (2 personas)', '32.00'],
    ['Churrasco criollo', '20.00'],
    ['Pabellón criollo', '9.00'],
    ['Menú ejecutivo', '11.00'],
    ['Bagre a la plancha', '11.00'],
    ['Churrasco de mero a la plancha', '17.00'],
    ['Pasta con salsa a la boloña', '9.00'],
    ['Hamburguesa Royal (queso, jamón, huevo, tomate, lechuga y papas fritas)', '11.00'],
  ]),
  // Ahumados Restaurant
  ...menu(4, [
    ['Ración de tequeños (10 unidades con salsa rosada)', '12.00'],
    ['Arepa de chicharrón', '1.50'],
    ['Cachapa mediana con queso de mano', '7.00'],
    ['Lomito de res encebollado (con yuca, ensalada, aguacate y guacamole)', '15.00'],
    ['Pernil, costilla o carne en vara, 1 kg', '48.00'],
    ['Salmón a la plancha, al ajillo o a la meunière (con contorno)', '22.00'],
    ['Parrilla mar y tierra', '40.00'],
    ['Pollo a la plancha, 400 g (con ensalada y papas fritas)', '13.00'],
    ['Hamburguesa clásica (250 g de carne)', '8.00'],
    ['Picadillo llanero (con carne ahumada, arroz o yuca)', '7.00'],
  ]),
  // El Pollo Dorado
  ...menu(5, [
    ['Pollo entero a la brasa', '12.00'],
    ['Medio pollo a la brasa', '6.50'],
    ['Combo Junior: 3 piezas de pollo crispy, papas fritas, ensalada y bebida pequeña', '12.00'],
    ['Combo Super Pollo Dorado: 12 piezas de pollo, papas fritas, ensalada y refresco 1,5 L', '34.00'],
    ['Pizza margarita mediana', '11.00'],
    ['Pizza El Pollo Dorado familiar (pollo, jamón, tocineta y pimentón)', '24.00'],
    ['Parrilla mixta (2 personas)', '30.00'],
    ['Pabellón criollo', '9.00'],
    ['Pasticho de carne', '9.00'],
    ['Hamburguesa Popular (250 g de carne, jamón, queso, tocineta y papas fritas)', '8.00'],
  ]),

  // Menús de los locales de ejemplo.
  ...menu(8, [
    ['Pabellón criollo', '7.00'],
    ['Pisillo de chigüire', '9.00', false],
    ['Sopa de picadillo', '5.50'],
    ['Pollo guisado con arroz', '6.00'],
    ['Papelón con limón', '1.50'],
  ]),
  ...menu(12, [
    ['Pizza de la casa', '10.00'],
    ['Pizza de jamón', '8.50'],
    ['Pizza de maíz y tocineta', '9.50'],
    ['Refresco de 1,5 litros', '2.50'],
  ]),
  ...menu(15, [
    ['Pizza margarita', '8.00'],
    ['Pizza llanera con carne mechada', '11.00'],
    ['Pizza de pepperoni', '9.50'],
    ['Pizza cuatro quesos', '10.50', false],
    ['Tequeños (6 unidades)', '4.00'],
    ['Limonada frappé', '2.50'],
  ]),
  ...menu(30, [['Hamburguesa sencilla', '4.00']]),
]
