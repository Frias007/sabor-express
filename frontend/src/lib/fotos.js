// Prepara la foto antes de enviarla: Render gratis tiene poca potencia y los datos del
// teléfono cuestan (ficha 0007).

/** Los formatos que acepta Django. Con esta lista, el iPhone convierte solo sus fotos HEIC. */
export const FORMATOS = 'image/jpeg,image/png,image/webp'
export const FOTOS_POR_LOCAL = 10

const LADO_MAXIMO = 1600
const CALIDAD = 0.85

/**
 * Recibe el archivo que eligió la persona y responde con una copia más liviana, en JPG. La
 * copia no lleva los datos escondidos de la original, como el lugar donde se tomó (RNF-07).
 */
export async function prepararFoto(archivo) {
  const url = URL.createObjectURL(archivo)
  try {
    const imagen = new Image()
    imagen.src = url
    await imagen.decode()
    const { naturalWidth: ancho, naturalHeight: alto } = imagen
    const escala = Math.min(1, LADO_MAXIMO / Math.max(ancho, alto))
    const lienzo = document.createElement('canvas')
    lienzo.width = Math.round(ancho * escala)
    lienzo.height = Math.round(alto * escala)
    const pincel = lienzo.getContext('2d')
    // El JPG no tiene transparencia: sin este fondo, un logo en PNG saldría sobre negro.
    pincel.fillStyle = 'white'
    pincel.fillRect(0, 0, lienzo.width, lienzo.height)
    pincel.drawImage(imagen, 0, 0, lienzo.width, lienzo.height)
    const foto = await new Promise((lista) => lienzo.toBlob(lista, 'image/jpeg', CALIDAD))
    if (!foto) throw new Error('El navegador no pudo crear la copia.')
    return foto
  } finally {
    URL.revokeObjectURL(url)
  }
}
