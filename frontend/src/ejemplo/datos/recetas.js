// Tablas de recetas (Figura 24). Las dos tortillas son las de la Figura 14. Las
// recetas no llevan foto porque la tabla receta no tiene ese campo.

export const categorias_receta = [
  { id: 1, nombre: 'Desayunos' },
  { id: 2, nombre: 'Platos fuertes' },
  { id: 3, nombre: 'Sopas' },
  { id: 4, nombre: 'Para picar' },
  { id: 5, nombre: 'Dulces' },
]

// Los básicos no cuentan como faltantes: son solo estos tres (RN-07).
const BASICOS = ['Sal', 'Agua', 'Aceite']

const NOMBRES = [
  ...BASICOS,
  'Aguacate',
  'Ají dulce',
  'Ajo',
  'Arroz',
  'Auyama',
  'Azúcar',
  'Canela',
  'Caraotas negras',
  'Carne para mechar',
  'Carne seca',
  'Cebolla',
  'Cilantro',
  'Harina de maíz',
  'Harina de trigo',
  'Huevo',
  'Leche',
  'Maíz tierno',
  'Mantequilla',
  'Mayonesa',
  'Pimentón',
  'Plátano',
  'Pollo',
  'Queso blanco',
  'Tomate',
  'Topocho',
  'Yuca',
]

export const ingredientes = NOMBRES.map((nombre, posicion) => ({
  id: posicion + 1,
  nombre,
  es_basico: BASICOS.includes(nombre),
}))

const idDe = (nombre) => ingredientes.find((ingrediente) => ingrediente.nombre === nombre).id

export const recetas = []
export const receta_ingrediente = []
export const receta_categoria = []

/** Reparte una receta en sus tres tablas. Cada paso va en una línea de «preparacion». */
function receta(id, datos, categorias, lista, pasos) {
  recetas.push({
    id,
    porciones: 4,
    es_tipica: true,
    autor_id: 1,
    receta_origen_id: null,
    ...datos,
    preparacion: pasos.join('\n'),
  })
  for (const categoria_id of categorias) receta_categoria.push({ receta_id: id, categoria_id })
  for (const [nombre, cantidad, unidad] of lista) {
    receta_ingrediente.push({ receta_id: id, ingrediente_id: idDe(nombre), cantidad, unidad })
  }
}

receta(
  1,
  { nombre: 'Pabellón criollo' },
  [2],
  [
    ['Carne para mechar', '600.00', 'g'],
    ['Caraotas negras', '2.00', 'tazas'],
    ['Arroz', '2.00', 'tazas'],
    ['Plátano', '2.00', 'unidades'],
    ['Cebolla', '1.00', 'unidades'],
    ['Pimentón', '1.00', 'unidades'],
    ['Ajo', '4.00', 'dientes'],
    ['Aceite', '4.00', 'cucharadas'],
    ['Sal', '2.00', 'cucharaditas'],
    ['Agua', '3.00', 'litros'],
  ],
  [
    'Remoja las caraotas desde la noche anterior. Cocínalas en agua limpia hasta que ablanden.',
    'Hierve la carne con sal hasta que esté muy blanda. Déjala enfriar y desméchala con las manos.',
    'Sofríe la cebolla, el pimentón y el ajo picaditos. Usa la mitad para la carne y la otra mitad para las caraotas.',
    'Prepara el arroz blanco con cuatro tazas de agua y una pizca de sal.',
    'Corta los plátanos maduros en tajadas y fríelos hasta que doren.',
    'Sirve el arroz en el centro, con la carne a un lado, las caraotas al otro y las tajadas alrededor.',
  ],
)

receta(
  2,
  { nombre: 'Sopa de picadillo', porciones: 6 },
  [3],
  [
    ['Carne seca', '500.00', 'g'],
    ['Topocho', '3.00', 'unidades'],
    ['Yuca', '500.00', 'g'],
    ['Auyama', '300.00', 'g'],
    ['Cebolla', '1.00', 'unidades'],
    ['Ají dulce', '4.00', 'unidades'],
    ['Ajo', '3.00', 'dientes'],
    ['Cilantro', '1.00', 'ramas'],
    ['Agua', '2.50', 'litros'],
    ['Sal', '1.00', 'cucharaditas'],
  ],
  [
    'Lava la carne seca y déjala en agua un par de horas para quitarle la sal.',
    'Cocínala hasta que ablande. Guarda ese caldo y pica la carne bien menudita.',
    'Pela y pica en cuadritos el topocho, la yuca y la auyama. Cocínalos en el caldo.',
    'Agrega la carne, la cebolla, el ají dulce y el ajo picaditos. Deja hervir 20 minutos.',
    'Prueba la sal, apaga y termina con el cilantro picado.',
  ],
)

receta(
  3,
  { nombre: 'Pisillo llanero' },
  [2],
  [
    ['Carne seca', '500.00', 'g'],
    ['Cebolla', '1.00', 'unidades'],
    ['Ají dulce', '5.00', 'unidades'],
    ['Ajo', '3.00', 'dientes'],
    ['Tomate', '1.00', 'unidades'],
    ['Aceite', '3.00', 'cucharadas'],
    ['Agua', '2.00', 'litros'],
  ],
  [
    'Remoja la carne seca desde la noche anterior y cambia el agua una vez.',
    'Hiérvela hasta que ablande y déjala enfriar.',
    'Desméchala y machácala en el pilón hasta que quede como una hebra fina.',
    'Sofríe la cebolla, el ají dulce, el ajo y el tomate picaditos.',
    'Agrega la carne y remueve a fuego bajo hasta que quede suelta y seca.',
  ],
)

receta(
  4,
  { nombre: 'Tortilla de plátano', porciones: 2 },
  [1],
  [
    ['Plátano', '2.00', 'unidades'],
    ['Huevo', '4.00', 'unidades'],
    ['Aceite', '3.00', 'cucharadas'],
    ['Sal', '1.00', 'pizcas'],
  ],
  [
    'Pela los plátanos maduros, córtalos en tajadas y fríelos hasta que doren.',
    'Bate los huevos con la sal.',
    'Pon las tajadas en un sartén con poco aceite y vierte los huevos encima.',
    'Cocina a fuego bajo hasta que cuaje. Voltéala con ayuda de un plato y dora el otro lado.',
  ],
)

// La versión de María: copia vinculada a la receta 4, que no cambió (RN-05).
receta(
  5,
  {
    nombre: 'Tortilla con queso',
    porciones: 2,
    es_tipica: false,
    autor_id: 2,
    receta_origen_id: 4,
  },
  [1],
  [
    ['Plátano', '2.00', 'unidades'],
    ['Huevo', '4.00', 'unidades'],
    ['Queso blanco', '100.00', 'g'],
    ['Aceite', '3.00', 'cucharadas'],
  ],
  [
    'Pela los plátanos maduros, córtalos en tajadas y fríelos hasta que doren.',
    'Bate los huevos con el queso rallado. No hace falta más sal.',
    'Pon las tajadas en un sartén con poco aceite y vierte la mezcla encima.',
    'Cocina a fuego bajo hasta que cuaje. Voltéala con ayuda de un plato y dora el otro lado.',
  ],
)

receta(
  6,
  { nombre: 'Reina pepiada' },
  [1, 4],
  [
    ['Harina de maíz', '2.00', 'tazas'],
    ['Pollo', '400.00', 'g'],
    ['Aguacate', '1.00', 'unidades'],
    ['Mayonesa', '3.00', 'cucharadas'],
    ['Agua', '2.50', 'tazas'],
    ['Sal', '1.00', 'cucharaditas'],
  ],
  [
    'Hierve el pollo con sal, déjalo enfriar y desméchalo.',
    'Mezcla el pollo con el aguacate en trocitos y la mayonesa.',
    'Amasa la harina con el agua y la sal. Deja reposar cinco minutos y forma cuatro arepas.',
    'Ásalas en el budare hasta que suenen huecas al tocarlas.',
    'Ábrelas y rellénalas.',
  ],
)

receta(
  7,
  { nombre: 'Torta de plátano', porciones: 6, es_tipica: false, autor_id: 10 },
  [5],
  [
    ['Plátano', '4.00', 'unidades'],
    ['Huevo', '3.00', 'unidades'],
    ['Queso blanco', '200.00', 'g'],
    ['Leche', '0.50', 'tazas'],
  ],
  [
    'Usa plátanos bien maduros. Hiérvelos o ásalos y hazlos puré.',
    'Bate los huevos con la leche y mézclalos con el puré y el queso rallado.',
    'Vierte todo en un molde engrasado.',
    'Hornea a 180 °C durante unos 40 minutos, hasta que dore.',
  ],
)

receta(
  8,
  { nombre: 'Tequeños' },
  [4],
  [
    ['Harina de trigo', '2.00', 'tazas'],
    ['Queso blanco', '400.00', 'g'],
    ['Huevo', '1.00', 'unidades'],
    ['Mantequilla', '3.00', 'cucharadas'],
    ['Agua', '0.50', 'tazas'],
    ['Sal', '1.00', 'cucharaditas'],
    ['Aceite', '3.00', 'tazas'],
  ],
  [
    'Amasa la harina con la mantequilla, el huevo, el agua y la sal. Deja reposar 30 minutos.',
    'Corta el queso en palitos del largo de un dedo.',
    'Estira la masa y córtala en tiras.',
    'Envuelve cada palito en espiral y cierra bien las puntas, para que el queso no se salga.',
    'Fríelos en aceite caliente hasta que doren.',
  ],
)

receta(
  9,
  { nombre: 'Cachapas con queso' },
  [1],
  [
    ['Maíz tierno', '6.00', 'unidades'],
    ['Leche', '0.25', 'tazas'],
    ['Azúcar', '2.00', 'cucharadas'],
    ['Queso blanco', '300.00', 'g'],
    ['Mantequilla', '2.00', 'cucharadas'],
    ['Sal', '1.00', 'cucharaditas'],
  ],
  [
    'Desgrana el maíz y muélelo con la leche, el azúcar y la sal. La mezcla debe quedar espesa.',
    'Calienta el budare y engrásalo con un poquito de mantequilla.',
    'Vierte un cucharón de mezcla y extiéndelo en forma de círculo.',
    'Cuando salgan burbujas arriba, voltéala y dora el otro lado.',
    'Rellénala con el queso y dóblala.',
  ],
)

receta(
  10,
  { nombre: 'Perico con arepa', porciones: 2 },
  [1],
  [
    ['Huevo', '4.00', 'unidades'],
    ['Tomate', '1.00', 'unidades'],
    ['Cebolla', '0.50', 'unidades'],
    ['Harina de maíz', '1.00', 'tazas'],
    ['Agua', '1.25', 'tazas'],
    ['Aceite', '2.00', 'cucharadas'],
    ['Sal', '1.00', 'cucharaditas'],
  ],
  [
    'Amasa la harina con el agua y la mitad de la sal. Forma dos arepas y ásalas en el budare.',
    'Sofríe la cebolla y el tomate picaditos.',
    'Agrega los huevos batidos con el resto de la sal y remueve hasta que cuajen.',
    'Sirve el perico con la arepa caliente.',
  ],
)

receta(
  11,
  { nombre: 'Arroz con leche', porciones: 6 },
  [5],
  [
    ['Arroz', '1.00', 'tazas'],
    ['Leche', '1.00', 'litros'],
    ['Azúcar', '0.75', 'tazas'],
    ['Canela', '2.00', 'ramas'],
    ['Agua', '2.00', 'tazas'],
    ['Sal', '1.00', 'pizcas'],
  ],
  [
    'Cocina el arroz en el agua, con la canela y la sal, hasta que casi se seque.',
    'Agrega la leche y el azúcar. Remueve seguido, a fuego bajo.',
    'Apaga cuando esté cremoso: al enfriarse espesa un poco más.',
  ],
)

let siguiente = 1
const valoracion = (receta_id, usuario_id, estrellas, comentario) => ({
  id: siguiente++,
  receta_id,
  usuario_id,
  estrellas,
  comentario,
})

export const valoraciones_receta = [
  valoracion(1, 10, 5, 'Así lo hacía mi mamá. El secreto está en no apurar la carne.'),
  valoracion(1, 11, 5, 'Rendidor y sabroso. Con queso rallado encima queda mejor.'),
  valoracion(1, 8, 4, 'Las caraotas necesitaron más tiempo, pero valió la pena.'),
  valoracion(2, 11, 5, 'Sopa de verdad, de las que levantan.'),
  valoracion(2, 9, 5, 'La hice un domingo y no quedó nada.'),
  valoracion(3, 12, 4, 'Con arroz y topocho queda perfecto.'),
  valoracion(4, 2, 5, 'Con lo que había en la nevera. ¡Me salvó el domingo!'),
  valoracion(4, 13, 4, 'Facilísima. A los niños les encantó.'),
  valoracion(5, 10, 5, 'El queso le da el toque.'),
  valoracion(7, 7, 4, 'Quedó húmeda y dulcita.'),
  valoracion(8, 13, 5, 'Hay que cerrar bien las puntas, como dice la receta.'),
  valoracion(8, 2, 5, 'Se acabaron en cinco minutos.'),
  valoracion(9, 8, 5, 'Con queso de mano, una maravilla.'),
  valoracion(10, 9, 4, 'El desayuno de todos los días.'),
]

// Tabla receta_guardada.
export const recetas_guardadas = [{ usuario_id: 2, receta_id: 1 }]
