/** «Plátano» → «platano»: para comparar sin fijarse en acentos ni mayúsculas. */
export const sinAcentos = (texto) =>
  texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
