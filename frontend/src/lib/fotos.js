// En la app real la foto viaja a Cloudinary y aquí llega su dirección. En el
// prototipo la foto no sale del navegador: se achica y se guarda como texto.

const LADO_MAXIMO = 900

/** Recibe el archivo que eligió la persona y responde con una url que <img> entiende. */
export async function prepararFoto(archivo) {
  const imagen = await createImageBitmap(archivo)
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height))
  const lienzo = document.createElement('canvas')
  lienzo.width = Math.round(imagen.width * escala)
  lienzo.height = Math.round(imagen.height * escala)
  lienzo.getContext('2d').drawImage(imagen, 0, 0, lienzo.width, lienzo.height)
  imagen.close()
  return lienzo.toDataURL('image/jpeg', 0.8)
}
