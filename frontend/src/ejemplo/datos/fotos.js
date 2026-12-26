// Tabla foto_restaurante: restaurante, url y orden. Las fotos viven en Cloudinary y
// los dibujos de los locales de ejemplo, en la carpeta public/.
const CLOUDINARY = 'https://res.cloudinary.com/zyikj1xu/image/upload/v1798286935'

const galeria = (restaurante_id, archivos) =>
  archivos.map((url, posicion) => ({ restaurante_id, url, orden: posicion + 1 }))

export const foto_restaurante = [
  // Fotos PROVISIONALES de los locales reales: se cambian por fotos propias antes
  // de la publicación final, el 3 de enero de 2027.
  ...galeria(1, [`${CLOUDINARY}/el-budare-1.jpg`]),
  ...galeria(2, [`${CLOUDINARY}/la-cachamita-dorada-1.jpg`]),
  ...galeria(3, [`${CLOUDINARY}/la-cascada-1.jpg`]),
  ...galeria(4, [`${CLOUDINARY}/ahumados-restaurant-1.jpg`]),
  ...galeria(5, [`${CLOUDINARY}/el-pollo-dorado-1.jpg`]),

  // Dibujos de los locales de ejemplo.
  ...galeria(8, ['/ejemplos/pabellon.svg', '/ejemplos/sopa.svg', '/ejemplos/fachada-azul.svg']),
  ...galeria(12, ['/ejemplos/pizza-maiz.svg', '/ejemplos/fachada-azul.svg']),
  ...galeria(15, [
    '/ejemplos/pizza.svg',
    '/ejemplos/pizza-pepperoni.svg',
    '/ejemplos/fachada-naranja.svg',
  ]),
  ...galeria(30, ['/ejemplos/fachada-azul.svg']),
]
