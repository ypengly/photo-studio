import type { LayoutState } from '../types'

export type Rect = { x: number; y: number; w: number; h: number }
export type Geo = { cx: number; cy: number; w: number; h: number; a: number }
const rc = (x: number, y: number, w: number, h: number, a = 0): Geo => ({ cx: x + w / 2, cy: y + h / 2, w, h, a })
function rnd(seed: number) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280) }

function grid(r: Rect, n: number, g: number, forceCols?: number): Geo[] {
  const cols = forceCols || Math.max(1, Math.min(n, Math.round(Math.sqrt((n * r.w) / r.h))))
  const rows = Math.ceil(n / cols)
  const cw = (r.w - g * (cols - 1)) / cols, ch = (r.h - g * (rows - 1)) / rows
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols), col = i % cols
    const inRow = row === rows - 1 ? n - cols * (rows - 1) : cols
    const off = ((cols - inRow) * (cw + g)) / 2
    return rc(r.x + off + col * (cw + g), r.y + row * (ch + g), cw, ch)
  })
}
const split = (r: Rect, n: number, g: number) => (n > 3 ? grid(r, n, g) : r.w >= r.h ? grid(r, n, g, n) : grid(r, n, g, 1))
function feature(r: Rect, n: number, g: number): Geo[] {
  if (n === 1) return [rc(r.x, r.y, r.w, r.h)]
  const land = r.w > r.h * 1.15
  const big = land ? rc(r.x, r.y, r.w * 0.58, r.h) : rc(r.x, r.y, r.w, r.h * 0.58)
  const rest = land ? { x: r.x + r.w * 0.58 + g, y: r.y, w: r.w * 0.42 - g, h: r.h } : { x: r.x, y: r.y + r.h * 0.58 + g, w: r.w, h: r.h * 0.42 - g }
  return [big, ...grid(rest, n - 1, g)]
}
function stack(r: Rect, n: number, g: number, seed: number): Geo[] {
  const w = Math.min(r.w * 0.68, r.h * 0.68 * 0.8), h = w * 1.25
  return Array.from({ length: n }, (_, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1)
    return { cx: r.x + r.w / 2 + (t - 0.5) * (r.w - w) * 0.9, cy: r.y + r.h / 2 + (t - 0.5) * (r.h - h) * 0.9, w, h, a: n === 1 ? 0 : (i % 2 ? 1 : -1) * (3 + ((i * 2 + seed) % 5)) }
  })
}
function polaroid(r: Rect, n: number, g: number, seed: number): Geo[] {
  const R = rnd(seed)
  return grid(r, n, g).map((c) => {
    const h = Math.min(c.h * 0.94, (c.w * 0.94) / 0.82)
    return { cx: c.cx, cy: c.cy, w: h * 0.82, h, a: (R() - 0.5) * 12 }
  })
}
function strip(r: Rect, n: number, g: number): Geo[] {
  if (r.w > r.h) return strip({ x: r.y, y: r.x, w: r.h, h: r.w }, n, g).map((s) => ({ cx: s.cy, cy: s.cx, w: s.h, h: s.w, a: 0 }))
  const k = Math.ceil(n / 4), out: Geo[] = []
  const colW = (r.w - g * (k - 1)) / k
  for (let j = 0; j < k; j++) {
    const m = Math.floor(n / k) + (j < n % k ? 1 : 0)
    const h = (r.h - g * (m - 1)) / m, w = Math.min(colW, h * 1.5)
    const x0 = r.x + j * (colW + g) + (colW - w) / 2
    for (let i = 0; i < m; i++) out.push(rc(x0, r.y + i * (h + g), w, h))
  }
  return out
}
function heart(r: Rect, n: number, g: number, seed: number): Geo[] {
  if (n < 3) return grid(r, n, g)
  const R = rnd(seed), m = Math.min(r.w, r.h)
  const s = m * (n <= 4 ? 0.34 : n <= 6 ? 0.3 : n <= 8 ? 0.26 : 0.23)
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2 + Math.PI
    const x = 16 * Math.pow(Math.sin(t), 3)
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
    const ny = (y + 12) / 29
    return { cx: r.x + r.w / 2 + (x / 16) * (r.w / 2 - s / 2), cy: r.y + r.h / 2 + (ny - 0.5) * (r.h - s), w: s, h: s, a: (R() - 0.5) * 14 }
  })
}
function magazine(r: Rect, n: number, g: number): Geo[] {
  if (n === 1) return [rc(r.x, r.y, r.w, r.h)]
  const bw = r.w * 0.56
  return [rc(r.x, r.y, bw, r.h), ...grid({ x: r.x + bw + g, y: r.y, w: r.w - bw - g, h: r.h }, n - 1, g, n - 1 > 3 ? undefined : 1)]
}
function scatter(r: Rect, n: number, g: number, seed: number): Geo[] {
  const R = rnd(seed)
  const cells = grid(r, n, 0)
  const base = Math.min(r.w, r.h) * (n <= 3 ? 0.5 : n <= 6 ? 0.38 : 0.3)
  return cells.map((c) => {
    const s = base * (0.85 + R() * 0.3)
    return { cx: c.cx + (R() - 0.5) * c.w * 0.3, cy: c.cy + (R() - 0.5) * c.h * 0.3, w: s, h: s * (0.85 + R() * 0.3), a: (R() - 0.5) * 20 }
  })
}
function diagonal(r: Rect, n: number, g: number): Geo[] {
  const w = r.w * (n > 5 ? 0.42 : 0.52), h = w * 0.78
  return Array.from({ length: n }, (_, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1)
    return { cx: r.x + w / 2 + t * (r.w - w), cy: r.y + h / 2 + t * (r.h - h), w, h, a: (i % 2 ? 1 : -1) * 4 }
  })
}
function ring(r: Rect, n: number, g: number, seed: number): Geo[] {
  if (n < 3) return grid(r, n, g)
  const m = Math.min(r.w, r.h), R = (m / 2) * 0.68
  const s = Math.min(((2 * Math.PI * R) / n) * 0.95, m * 0.36)
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2 - Math.PI / 2
    return { cx: r.x + r.w / 2 + Math.cos(t) * R, cy: r.y + r.h / 2 + Math.sin(t) * R, w: s, h: s, a: 0 }
  })
}
function mosaic(r: Rect, n: number, g: number, seed: number): Geo[] {
  const R = rnd(seed), out: Geo[] = []
  const rec = (q: Rect, k: number) => {
    if (k === 1) { out.push(rc(q.x, q.y, q.w, q.h)); return }
    const a = Math.min(k - 1, Math.max(1, Math.round(k * (0.35 + R() * 0.3))))
    const f = a / k
    if (q.w >= q.h) { const w1 = (q.w - g) * f; rec({ x: q.x, y: q.y, w: w1, h: q.h }, a); rec({ x: q.x + w1 + g, y: q.y, w: q.w - w1 - g, h: q.h }, k - a) }
    else { const h1 = (q.h - g) * f; rec({ x: q.x, y: q.y, w: q.w, h: h1 }, a); rec({ x: q.x, y: q.y + h1 + g, w: q.w, h: q.h - h1 - g }, k - a) }
  }
  rec(r, n)
  return out
}

type Fn = (r: Rect, n: number, g: number, seed: number) => Geo[]
export const LAYOUTS: Record<string, { label: string; min: number; max: number; fn: Fn }> = {
  grid: { label: 'Grid', min: 1, max: 10, fn: grid as Fn },
  split: { label: 'Split', min: 1, max: 3, fn: split as Fn },
  feature: { label: 'Feature', min: 2, max: 10, fn: feature as Fn },
  stack: { label: 'Photo stack', min: 1, max: 10, fn: stack },
  polaroid: { label: 'Polaroid', min: 1, max: 10, fn: polaroid },
  strip: { label: 'Film strip', min: 2, max: 10, fn: strip as Fn },
  heart: { label: 'Heart', min: 3, max: 10, fn: heart },
  magazine: { label: 'Magazine', min: 2, max: 10, fn: magazine as Fn },
  contact: { label: 'Contact sheet', min: 4, max: 10, fn: (r, n, g) => grid(r, n, Math.max(6, g * 0.35)) },
  scatter: { label: 'Freestyle', min: 1, max: 10, fn: scatter },
  diagonal: { label: 'Overlap', min: 2, max: 10, fn: diagonal as Fn },
  ring: { label: 'Ring', min: 3, max: 10, fn: ring },
  mosaic: { label: 'Asymmetric', min: 2, max: 10, fn: mosaic },
}

export function computeSlots(L: LayoutState, W: number, H: number): Geo[] {
  const def = LAYOUTS[L.id] || LAYOUTS.grid
  const n = Math.max(1, Math.min(10, Math.max(def.min, Math.min(def.max, L.n))))
  const [fx, fy, fw, fh] = L.region
  const gap = L.gap * (Math.min(W, H) / 1080)
  return def.fn({ x: fx * W, y: fy * H, w: fw * W, h: fh * H }, n, gap, L.seed)
}
export const clampCount = (id: string, n: number) => { const d = LAYOUTS[id] || LAYOUTS.grid; return Math.max(d.min, Math.min(d.max, n)) }
