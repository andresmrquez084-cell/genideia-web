/**
 * Reduce una imagen elegida o fotografiada antes de guardarla.
 *
 * localStorage tiene un límite de pocos MB, así que las fotos del conductor
 * se recortan a 720 px de ancho y se guardan como JPEG liviano.
 */
const ANCHO_MAX = 720
const CALIDAD = 0.62

export async function archivoAPreview(file: File): Promise<string> {
  const dataUrl = await leerComoDataUrl(file)
  if (!file.type.startsWith('image/')) return dataUrl
  try {
    return await reducir(dataUrl)
  } catch {
    return dataUrl
  }
}

function leerComoDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'))
    reader.readAsDataURL(file)
  })
}

function reducir(dataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const escala = Math.min(1, ANCHO_MAX / img.width)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * escala)
      canvas.height = Math.round(img.height * escala)
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('Canvas no disponible'))
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', CALIDAD))
    }
    img.onerror = () => reject(new Error('No se pudo procesar la imagen'))
    img.src = dataUrl
  })
}
