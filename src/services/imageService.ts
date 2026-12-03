import { appConfig } from '../config/appConfig'
import { uid } from '../utils/ids'

export type Photo = { id: string; name: string; blob: Blob; url: string; src: HTMLCanvasElement | HTMLImageElement; w: number; h: number }
const reg = new Map<string, Photo>()
const MAX_SIDE = 4096
const OK_EXT = /\.(jpe?g|png|webp|gif|bmp|avif|svg)$/i

export const getPhoto = (id: string | null) => (id ? reg.get(id) || null : null)

export async function photoFromBlob(blob: Blob, name: string, id = uid('p')): Promise<Photo> {
  const url = URL.createObjectURL(blob)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    let src: HTMLCanvasElement | HTMLImageElement = img
    let w = img.naturalWidth, h = img.naturalHeight
    if (!w || !h) throw new Error('empty image')
    if (Math.max(w, h) > MAX_SIDE) {
      const k = MAX_SIDE / Math.max(w, h)
      const cv = document.createElement('canvas')
      cv.width = Math.round(w * k); cv.height = Math.round(h * k)
      const ctx = cv.getContext('2d')!
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, cv.width, cv.height)
      src = cv; w = cv.width; h = cv.height
    }
    const p: Photo = { id, name, blob, url, src, w, h }
    reg.set(id, p)
    return p
  } catch (e) {
    URL.revokeObjectURL(url)
    throw e
  }
}

export async function addFile(file: File): Promise<Photo> {
  if (!(file.type.startsWith('image/') || OK_EXT.test(file.name))) throw new Error(`${file.name} is not an image the browser can open.`)
  if (file.size > appConfig.maxFileMB * 1048576) throw new Error(`${file.name} is larger than ${appConfig.maxFileMB} MB.`)
  try { return await photoFromBlob(file, file.name) } catch { throw new Error(`${file.name} could not be read (unsupported or damaged image).`) }
}

export function removePhoto(id: string) {
  const p = reg.get(id)
  if (p) { URL.revokeObjectURL(p.url); reg.delete(id) }
}
export function clearPhotos() { [...reg.keys()].forEach(removePhoto) }
