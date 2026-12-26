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
  ...menu(3, [
    ['Arepa reina pepiada', '3.50'],
    ['Arepa de carne mechada', '3.50'],
    ['Arepa pelúa', '4.00'],
    ['Arepa de queso llanero', '2.50'],
    ['Empanada de cazón', '2.00', false],
    ['Jugo natural de parchita', '1.50'],
  ]),
  ...menu(7, [
    ['Carne en vara para dos', '22.00'],
    ['Parrilla mixta', '18.00'],
    ['Punta trasera', '14.00'],
    ['Chorizo llanero', '6.00'],
    ['Yuca con guasacaca', '4.00'],
  ]),
  ...menu(8, [
    ['Pabellón criollo', '7.00'],
    ['Pisillo de chigüire', '9.00', false],
    ['Sopa de picadillo', '5.50'],
    ['Pollo guisado con arroz', '6.00'],
    ['Papelón con limón', '1.50'],
  ]),
  ...menu(11, [
    ['Hamburguesa de carne', '5.00'],
    ['Hamburguesa doble con tocineta', '7.50'],
    ['Hamburguesa de pollo crispy', '6.00'],
    ['Perro caliente con todo', '3.00'],
    ['Papas fritas', '3.00'],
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
  ...menu(18, [
    ['Café con leche', '1.50'],
    ['Marrón grande', '1.50'],
    ['Golfeado con queso', '2.50'],
    ['Torta de chocolate', '3.50'],
    ['Quesillo', '3.00'],
  ]),
  ...menu(21, [
    ['Bagre frito con tajadas', '10.00'],
    ['Bagre en coco', '12.00'],
    ['Caribe frito', '9.00'],
    ['Hervido de pescado', '7.00'],
    ['Tostones con queso', '4.00'],
  ]),
  ...menu(22, [
    ['Cachapa con queso de mano', '5.00'],
    ['Cachapa con cochino', '7.50'],
    ['Cachapa mixta', '8.50'],
    ['Chicha criolla', '2.00'],
  ]),
  ...menu(30, [['Hamburguesa sencilla', '4.00']]),
]
