import { engine } from '../canvas/engine'
import { saveBlob } from '../utils/ids'

export type ExportOpts = { format: 'png' | 'jpeg' | 'webp'; scale: number; width?: number; quality: number; transparent: boolean; bgColor: string }
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const MAX_AREA = isIOS ? 16_000_000 : 120_000_000

export function resolveSize(w: number, h: number, o: Pick<ExportOpts, 'scale' | 'width'>) {
  let m = o.width ? o.width / w : o.scale
  let limited = false
  if (w * m > 16384 || h * m > 16384 || w * h * m * m > MAX_AREA) {
    m = Math.min(16384 / w, 16384 / h, Math.sqrt(MAX_AREA / (w * h))); limited = true
  }
  return { m, w: Math.round(w * m), h: Math.round(h * m), limited }
}

export async function renderExport(o: ExportOpts) {
  const m = engine.model
  const size = resolveSize(m.w, m.h, o)
  const blob = await engine.exportBlob(o.format, size.m, o.quality / 100, o.transparent && o.format !== 'jpeg', o.bgColor)
  return { blob, ...size }
}
export const fileName = (name: string, fmt: string) => `${(name || 'my-design').replace(/[^\w\-]+/g, '-').toLowerCase()}.${fmt === 'jpeg' ? 'jpg' : fmt}`
export { saveBlob }
