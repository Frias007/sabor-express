// Tabla foto_restaurante: restaurante, url y orden. En la app real la url será
// de Cloudinary; aquí apunta a dibujos de ejemplo guardados en public/ejemplos.
const galeria = (restaurante_id, nombres) =>
  nombres.map((nombre, posicion) => ({
    restaurante_id,
    url: `/ejemplos/${nombre}.svg`,
    orden: posicion + 1,
  }))

export const foto_restaurante = [
  ...galeria(3, ['arepa', 'jugo', 'fachada-verde']),
  ...galeria(7, ['parrilla', 'yuca', 'fachada-naranja']),
  ...galeria(8, ['pabellon', 'sopa', 'fachada-azul']),
  ...galeria(11, ['hamburguesa', 'papas', 'fachada-noche']),
  ...galeria(12, ['pizza-maiz', 'fachada-azul']),
  ...galeria(15, ['pizza', 'pizza-pepperoni', 'fachada-naranja']),
  ...galeria(18, ['cafe', 'torta', 'fachada-verde']),
  ...galeria(21, ['pescado', 'sopa', 'fachada-azul']),
  ...galeria(22, ['cachapa', 'fachada-naranja']),
  ...galeria(30, ['hamburguesa']),
]
