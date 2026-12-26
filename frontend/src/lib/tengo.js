// Los ingredientes marcados viajan en la dirección (?tengo=4,7): así, al volver del
// detalle de una receta, siguen marcados.

export const leerTengo = (parametros) =>
  (parametros.get('tengo') ?? '')
    .split(',')
    .map(Number)
    .filter((id) => Number.isInteger(id) && id > 0)

export const escribirTengo = (ids) => (ids.length > 0 ? `?tengo=${ids.join(',')}` : '')
