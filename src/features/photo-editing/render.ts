import type { Adj, SlotItem } from '../../types'
import { DEFAULT_ADJ, FILTERS } from '../../data/filters'
import type { Photo } from '../../services/imageService'

export const PAD = 28 // transparent margin around every photo frame texture (room for shadows)

type CoverOpts = { zoom: number; px: number; py: number; flipH: boolean; flipV: boolean; fit: boolean }
export function drawCover(ctx: CanvasRenderingContext2D, src: CanvasImageSource & { width: number; height: number }, w: number, h: number, o: CoverOpts) {
  const iw = src.width, ih = src.height
  const base = o.fit ? Math.min(w / iw, h / ih) : Math.max(w / iw, h / ih)
  const s = base * o.zoom, dw = iw * s, dh = ih * s
  const mx = Math.max(0, (dw - w) / 2), my = Math.max(0, (dh - h) / 2)
  ctx.save()
  ctx.translate(w / 2, h / 2); ctx.scale(o.flipH ? -1 : 1, o.flipV ? -1 : 1); ctx.translate(-w / 2, -h / 2)
  ctx.drawImage(src, (w - dw) / 2 + o.px * mx, (h - dh) / 2 + o.py * my, dw, dh)
  ctx.restore()
}

export function applyEffects(cv: HTMLCanvasElement, adj: Adj, filterId: string) {
  const f = FILTERS.find((x) => x.id === filterId) || FILTERS[0]
  const A: any = {}
  for (const k of Object.keys(DEFAULT_ADJ)) A[k] = ((f.adj as any)?.[k] ?? 0) + (adj as any)[k]
  const fx = f.fx || {}
  const idle = Object.keys(DEFAULT_ADJ).every((k) => A[k] === 0) && !fx.gray && !fx.sepia && !fx.fade && !fx.overlay
  if (idle) return
  const W = cv.width, H = cv.height
  const ctx = cv.getContext('2d')!
  if (A.blur > 0) {
    const px = (A.blur / 100) * Math.min(W, H) * 0.03
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H
    const t: any = tmp.getContext('2d')!
    if ('filter' in t) { t.filter = `blur(${px}px)`; t.drawImage(cv, 0, 0) }
    else { // Safari fallback: down/up-scale blur
      const k = Math.max(1, px), sm = document.createElement('canvas'); sm.width = Math.max(1, W / k); sm.height = Math.max(1, H / k)
      sm.getContext('2d')!.drawImage(cv, 0, 0, sm.width, sm.height); t.imageSmoothingQuality = 'high'; t.drawImage(sm, 0, 0, W, H)
    }
    ctx.clearRect(0, 0, W, H); ctx.drawImage(tmp, 0, 0)
  }
  const img = ctx.getImageData(0, 0, W, H), d = img.data
  const exp = Math.pow(2, A.exposure / 50), br = A.brightness * 1.6
  const c = A.contrast * 2.55, cf = (259 * (c + 255)) / (255 * (259 - c))
  const sat = 1 + A.saturation / 100, tmpv = A.temperature * 0.5, tint = A.tint * 0.4
  const hi = A.highlights / 100, sh = A.shadows / 100, vig = A.vignette / 100
  const fade = fx.fade || 0, gray = fx.gray || 0, sep = fx.sepia || 0, ov = fx.overlay
  const cx = W / 2, cy = H / 2, maxd = Math.hypot(cx, cy)
  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    let r = d[i] * exp + br + tmpv + tint * 0.5, g = d[i + 1] * exp + br - tint, b = d[i + 2] * exp + br - tmpv + tint * 0.5
    let l = 0.299 * r + 0.587 * g + 0.114 * b
    if (hi || sh) { const dv = hi * Math.max(0, (l - 128) / 127) * 60 + sh * Math.max(0, (128 - l) / 128) * 60; r += dv; g += dv; b += dv }
    r = (r - 128) * cf + 128; g = (g - 128) * cf + 128; b = (b - 128) * cf + 128
    l = 0.299 * r + 0.587 * g + 0.114 * b
    r = l + (r - l) * sat; g = l + (g - l) * sat; b = l + (b - l) * sat
    if (gray) { l = 0.299 * r + 0.587 * g + 0.114 * b; r += (l - r) * gray; g += (l - g) * gray; b += (l - b) * gray }
    if (sep) { const sr = 0.393 * r + 0.769 * g + 0.189 * b, sg = 0.349 * r + 0.686 * g + 0.168 * b, sb = 0.272 * r + 0.534 * g + 0.131 * b; r += (sr - r) * sep; g += (sg - g) * sep; b += (sb - b) * sep }
    if (fade) { r = r * (1 - fade * 0.3) + fade * 45; g = g * (1 - fade * 0.3) + fade * 45; b = b * (1 - fade * 0.3) + fade * 45 }
    if (ov) { const a = ov[3]; r = r * (1 - a) + ov[0] * a; g = g * (1 - a) + ov[1] * a; b = b * (1 - a) + ov[2] * a }
    if (vig) { const x = p % W, y = (p / W) | 0, k = Math.max(0, 1 - vig * Math.max(0, Math.hypot(x - cx, y - cy) / maxd - 0.25) * 1.5); r *= k; g *= k; b *= k }
    d[i] = r; d[i + 1] = g; d[i + 2] = b
  }
  if (A.sharpness > 0) {
    const a = (A.sharpness / 100) * 1.1, src = new Uint8ClampedArray(d)
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const o = (y * W + x) * 4
      for (let ch = 0; ch < 3; ch++) d[o + ch] = src[o + ch] * (1 + 4 * a) - a * (src[o - 4 + ch] + src[o + 4 + ch] + src[o - W * 4 + ch] + src[o + W * 4 + ch])
    }
  }
  ctx.putImageData(img, 0, 0)
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  r = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath(); ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath()
}

/** Renders one photo frame (card, border, photo with filters, shadow) to a canvas of (w+2*PAD)*res pixels. */
export function renderSlot(it: SlotItem, photo: Photo | null, res: number) {
  const cv = document.createElement('canvas')
  cv.width = Math.max(1, Math.round((it.w + PAD * 2) * res)); cv.height = Math.max(1, Math.round((it.h + PAD * 2) * res))
  const ctx = cv.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.scale(res, res); ctx.translate(PAD, PAD)
  const { w, h, frame: f } = it
  const m = Math.min(w, h)
  const isCircle = f.type === 'circle'
  const radius = isCircle ? m / 2 : f.type === 'stamp' || f.type === 'film' ? 4 : f.radius
  let ins = { l: f.border, t: f.border, r: f.border, b: f.border }
  if (f.type === 'polaroid') { const k = Math.max(8, m * 0.07); ins = { l: k, t: k, r: k, b: k * 3.4 } }
  if (f.type === 'film') { ins = { l: m * 0.05, t: h * 0.15, r: m * 0.05, b: h * 0.15 } }
  if (f.type === 'stamp') { const k = Math.max(14, f.border + 8); ins = { l: k, t: k, r: k, b: k } }
  // card (with shadow)
  ctx.save()
  if (f.shadow > 0) { ctx.shadowColor = 'rgba(60,40,80,.28)'; ctx.shadowBlur = f.shadow * 1.6; ctx.shadowOffsetY = f.shadow * 0.45 }
  ctx.fillStyle = f.type === 'film' ? '#17151a' : f.color
  if (isCircle) { ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2) } else rr(ctx, 0, 0, w, h, radius)
  ctx.fill(); ctx.restore()
  if (f.type === 'stamp') { // perforated edge
    ctx.save(); ctx.globalCompositeOperation = 'destination-out'
    const s = 11, nx = Math.round(w / s), ny = Math.round(h / s)
    for (let i = 0; i <= nx; i++) for (const y of [0, h]) { ctx.beginPath(); ctx.arc((i * w) / nx, y, 4, 0, 7); ctx.fill() }
    for (let j = 0; j <= ny; j++) for (const x of [0, w]) { ctx.beginPath(); ctx.arc(x, (j * h) / ny, 4, 0, 7); ctx.fill() }
    ctx.restore()
  }
  if (f.type === 'film') { // sprocket holes
    ctx.fillStyle = '#f4efe6'
    const hs = Math.max(5, h * 0.05), n = Math.max(3, Math.floor(w / (hs * 2.4)))
    for (let i = 0; i < n; i++) { const x = ((i + 0.5) * w) / n - hs / 2; rr(ctx, x, (ins.t - hs) / 2, hs, hs, 1.5); ctx.fill(); rr(ctx, x, h - (ins.b + hs) / 2, hs, hs, 1.5); ctx.fill() }
  }
  // photo
  const pw = Math.max(4, w - ins.l - ins.r), ph = Math.max(4, h - ins.t - ins.b)
  const ir = isCircle ? Math.min(pw, ph) / 2 : f.type === 'polaroid' || f.type === 'film' || f.type === 'stamp' ? 2 : Math.max(0, radius - f.border)
  ctx.save()
  if (isCircle) { ctx.beginPath(); ctx.ellipse(ins.l + pw / 2, ins.t + ph / 2, pw / 2, ph / 2, 0, 0, Math.PI * 2) } else rr(ctx, ins.l, ins.t, pw, ph, ir)
  ctx.clip()
  if (photo) {
    const t = document.createElement('canvas')
    t.width = Math.max(1, Math.round(pw * res)); t.height = Math.max(1, Math.round(ph * res))
    const tc = t.getContext('2d')!
    tc.imageSmoothingQuality = 'high'
    tc.fillStyle = f.type === 'film' ? '#17151a' : f.color; tc.fillRect(0, 0, t.width, t.height)
    tc.scale(res, res)
    drawCover(tc, photo.src, pw, ph, it)
    applyEffects(t, it.adj, it.filter)
    ctx.drawImage(t, ins.l, ins.t, pw, ph)
  } else {
    ctx.fillStyle = '#f3ecfa'; ctx.fillRect(ins.l, ins.t, pw, ph)
    ctx.strokeStyle = '#c9b6f5'; ctx.lineWidth = 3; ctx.setLineDash([10, 8])
    ctx.strokeRect(ins.l + 8, ins.t + 8, pw - 16, ph - 16); ctx.setLineDash([])
    const s = Math.min(pw, ph), cx = ins.l + pw / 2, cy = ins.t + ph / 2
    ctx.fillStyle = '#b79cf0'; ctx.beginPath(); ctx.arc(cx, cy - s * 0.04, s * 0.09, 0, 7); ctx.fill()
    ctx.fillStyle = '#fff'; ctx.fillRect(cx - s * 0.012, cy - s * 0.09, s * 0.024, s * 0.1); ctx.fillRect(cx - s * 0.05, cy - s * 0.052, s * 0.1, s * 0.024)
    ctx.fillStyle = '#9a86c9'; ctx.font = `600 ${Math.max(12, s * 0.06)}px Quicksand, sans-serif`; ctx.textAlign = 'center'
    ctx.fillText('Add photo', cx, cy + s * 0.17)
  }
  ctx.restore()
  if (f.border > 0 && (f.type === 'plain' || f.type === 'round' || isCircle) && f.shadow === 0) { /* border is the card itself */ }
  return cv
}
