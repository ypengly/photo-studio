import { fabric } from 'fabric'
import type { Bg, Item, LayoutState, Model, SlotItem, StickerItem, TextItem } from '../types'
import { PAD, renderSlot } from '../features/photo-editing/render'
import { getPhoto } from '../services/imageService'
import { autosaveId, putPhotos, saveRecord } from '../services/storageService'
import { computeSlots, clampCount, LAYOUTS } from '../data/layouts'
import { buildModel, makeSlot, makeText, Template, TEMPLATES, DEFAULT_TEMPLATE } from '../data/templates'
import { ensureFonts } from '../data/fonts'
import { stickerSvg } from '../data/stickers'
import { useEditor } from '../store/editorStore'
import { uid } from '../utils/ids'

const RES = 1.5 // editor texture resolution; export re-renders at the export scale
const GRID = 54

function makeTexture(kind: string, c1: string, res: number) {
  const S = 256, cv = document.createElement('canvas')
  cv.width = cv.height = S * res
  const x = cv.getContext('2d')!
  x.scale(res, res); x.fillStyle = c1; x.fillRect(0, 0, S, S)
  const dots = (n: number, a: number, col: string, sz = 1) => { x.fillStyle = col; for (let i = 0; i < n; i++) { x.globalAlpha = Math.random() * a; x.fillRect(Math.random() * S, Math.random() * S, sz * (0.5 + Math.random()), sz * (0.5 + Math.random())) } x.globalAlpha = 1 }
  if (kind === 'paper') { dots(1400, 0.1, '#6b4a2f'); dots(60, 0.12, '#fff', 2) }
  else if (kind === 'kraft') { dots(2400, 0.16, '#5b3a22'); dots(200, 0.16, '#fff', 1.5) }
  else if (kind === 'grid') { x.strokeStyle = 'rgba(110,140,200,.3)'; x.lineWidth = 1; for (let i = 0; i <= S; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, S); x.moveTo(0, i); x.lineTo(S, i); x.stroke() } }
  else if (kind === 'lines') { x.strokeStyle = 'rgba(110,140,200,.32)'; x.lineWidth = 1.2; for (let i = 36; i <= S; i += 36) { x.beginPath(); x.moveTo(0, i); x.lineTo(S, i); x.stroke() } }
  else if (kind === 'dots') { x.fillStyle = 'rgba(180,150,200,.4)'; for (let i = 16; i < S; i += 32) for (let j = 16; j < S; j += 32) { x.beginPath(); x.arc(i, j, 2.4, 0, 7); x.fill() } }
  else if (kind === 'linen') { x.strokeStyle = 'rgba(90,70,60,.07)'; for (let i = 0; i < S; i += 3) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, S); x.moveTo(0, i); x.lineTo(S, i); x.stroke() } }
  return cv
}

class Engine {
  canvas: fabric.Canvas | null = null
  model!: Model
  hist: string[] = []
  hi = -1
  tok = 0
  loading = false
  zoom = 0.5
  snap = false
  onDbl: (id: string) => void = () => {}
  private soon: any = null
  private autoT: any = null

  init(el: HTMLCanvasElement) {
    const touch = matchMedia('(pointer: coarse)').matches
    fabric.Object.prototype.set({ transparentCorners: false, cornerColor: '#ffffff', cornerStrokeColor: '#8b6bd6', borderColor: '#8b6bd6', cornerStyle: 'circle', cornerSize: touch ? 22 : 12, touchCornerSize: 30, borderScaleFactor: 2 })
    const c = new fabric.Canvas(el, { width: 1080, height: 1350, preserveObjectStacking: true, selection: false, enableRetinaScaling: false, stopContextMenu: true, fireRightClick: false })
    this.canvas = c
    c.on('object:modified', (e: any) => { if (this.loading || !e.target) return; this.syncObj(e.target); this.commit() })
    c.on('object:moving', (e: any) => { if (this.snap && e.target) e.target.set({ left: Math.round(e.target.left / GRID) * GRID, top: Math.round(e.target.top / GRID) * GRID }) })
    const sel = () => this.emit()
    c.on('selection:created', sel); c.on('selection:updated', sel); c.on('selection:cleared', sel)
    c.on('text:changed', (e: any) => { const it = this.item((e.target as any).uid) as TextItem; if (it) { it.text = e.target.text; this.commitSoon() } })
    c.on('text:editing:exited', () => this.commit())
    c.on('mouse:dblclick', (e: any) => { const it = e.target && this.item(e.target.uid); if (it?.kind === 'slot') this.onDbl(it.id) })
  }
  dispose() { this.flush(); this.canvas?.dispose(); this.canvas = null }

  // ---------- helpers ----------
  item(id: string | null) { return id ? this.model?.items.find((i) => i.id === id) : undefined }
  obj(id: string) { return this.canvas?.getObjects().find((o: any) => o.uid === id) as any }
  selId(): string | null { return ((this.canvas?.getActiveObject() as any)?.uid as string) || null }
  slots() { return this.model.items.filter((i) => i.kind === 'slot') as SlotItem[] }
  emit() {
    useEditor.setState((s) => ({ model: { ...this.model }, selId: this.selId(), rev: s.rev + 1, canUndo: this.hi > 0, canRedo: this.hi < this.hist.length - 1 }))
  }
  setZoom(z: number) {
    this.zoom = z
    if (!this.canvas || !this.model) return
    this.canvas.setDimensions({ width: this.model.w * z, height: this.model.h * z }, { cssOnly: true })
    this.canvas.calcOffset()
  }

  // ---------- building objects ----------
  private slotObj(it: SlotItem) {
    const cv = renderSlot(it, getPhoto(it.photoId), RES)
    const o: any = new fabric.Image(cv as any, { left: it.cx, top: it.cy, originX: 'center', originY: 'center', angle: it.a, scaleX: 1 / RES, scaleY: 1 / RES, opacity: it.opacity, objectCaching: false, padding: -PAD, lockScalingFlip: true })
    o.uid = it.id
    return o
  }
  refreshSlot(it: SlotItem, res = RES) {
    const o = this.obj(it.id)
    if (!o) return
    const cv = renderSlot(it, getPhoto(it.photoId), res)
    o.setElement(cv)
    o.set({ width: cv.width, height: cv.height, scaleX: 1 / res, scaleY: 1 / res, angle: it.a, opacity: it.opacity, padding: -PAD * (res / RES === 1 ? 1 : 1) })
    o.dirty = true; o.setCoords()
    this.canvas?.requestRenderAll()
  }
  private applyText(t: any, it: TextItem) {
    t.set({
      text: it.text, fontFamily: it.font, fontSize: it.size, fill: it.color, textAlign: it.align, charSpacing: it.spacing * 10, lineHeight: it.lineH,
      opacity: it.opacity, fontWeight: it.bold ? 'bold' : 'normal', fontStyle: it.italic ? 'italic' : 'normal', underline: it.underline,
      backgroundColor: it.bg || '', width: it.w, angle: it.a,
      shadow: it.shadow ? new fabric.Shadow({ color: 'rgba(0,0,0,.35)', blur: 8, offsetX: 2, offsetY: 3 }) : (null as any),
    })
  }
  private textObj(it: TextItem) {
    const t: any = new fabric.Textbox(it.text, { left: it.cx, top: it.cy, originX: 'center', originY: 'center', splitByGrapheme: false, lockScalingFlip: true })
    this.applyText(t, it); t.uid = it.id
    return t
  }
  private stickerObj(it: StickerItem) {
    return new Promise<any>((res) => {
      fabric.loadSVGFromString(it.svg, (objs: any, opts: any) => {
        if (!objs || !objs.length) return res(null)
        const g: any = fabric.util.groupSVGElements(objs, opts)
        g.set({ left: it.cx, top: it.cy, originX: 'center', originY: 'center', angle: 0, flipX: it.flipX, flipY: it.flipY, opacity: it.opacity, lockUniScaling: true, lockScalingFlip: true })
        g.scale(it.size / (g.width || 100)); g.set({ angle: it.a })
        g.setControlsVisibility({ mt: false, mb: false, ml: false, mr: false })
        g.uid = it.id
        res(g)
      })
    })
  }
  private make(it: Item): Promise<any> | any {
    return it.kind === 'slot' ? this.slotObj(it) : it.kind === 'text' ? this.textObj(it) : this.stickerObj(it)
  }

  // ---------- background ----------
  async applyBg(res = 1) {
    const c = this.canvas!, b = this.model.bg, { w, h } = this.model
    c.backgroundImage = undefined as any; c.backgroundColor = ''
    if (b.type === 'solid') c.backgroundColor = b.c1
    else if (b.type === 'gradient') {
      const a = (b.angle * Math.PI) / 180, L = Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a)), dx = (Math.cos(a) * L) / 2, dy = (Math.sin(a) * L) / 2
      c.backgroundColor = new fabric.Gradient({ type: 'linear', gradientUnits: 'pixels', coords: { x1: w / 2 - dx, y1: h / 2 - dy, x2: w / 2 + dx, y2: h / 2 + dy }, colorStops: [{ offset: 0, color: b.c1 }, { offset: 1, color: b.c2 }] }) as any
    } else if (b.type === 'texture') {
      c.backgroundColor = new fabric.Pattern({ source: makeTexture(b.kind || 'paper', b.c1, res) as any, repeat: 'repeat', patternTransform: [1 / res, 0, 0, 1 / res, 0, 0] }) as any
    } else if (b.type === 'image' && b.src) {
      c.backgroundColor = b.c1
      await new Promise<void>((ok) => fabric.Image.fromURL(b.src!, (img: any) => {
        if (img && img.width) { const s = Math.max(w / img.width, h / img.height); img.set({ originX: 'center', originY: 'center', left: w / 2, top: h / 2, scaleX: s, scaleY: s }); c.backgroundImage = img }
        ok()
      }))
    }
    c.requestRenderAll()
  }
  async setBg(bg: Bg) { this.model.bg = bg; await this.applyBg(); this.commit() }

  // ---------- load / history ----------
  async load(m: Model) {
    const c = this.canvas
    if (!c) return
    const tok = ++this.tok
    this.loading = true
    this.model = m
    c.discardActiveObject(); c.clear()
    c.setDimensions({ width: m.w, height: m.h }, { backstoreOnly: true })
    await ensureFonts(m.items.filter((i) => i.kind === 'text').map((i: any) => i.font))
    const objs = await Promise.all(m.items.map((i) => this.make(i)))
    if (tok !== this.tok) return
    objs.forEach((o) => o && c.add(o))
    await this.applyBg()
    if (tok !== this.tok) return
    this.setZoom(this.zoom)
    this.loading = false
    c.requestRenderAll()
    this.emit()
  }
  async reset(m: Model) {
    await this.load(m)
    this.hist = [JSON.stringify(this.model)]; this.hi = 0
    this.emit()
  }
  syncObj(o: any) {
    const it: any = this.item(o.uid)
    if (!it) return
    it.cx = Math.round(o.left * 10) / 10; it.cy = Math.round(o.top * 10) / 10; it.a = Math.round((o.angle || 0) * 10) / 10
    if (it.kind === 'slot') {
      const sx = o.scaleX * RES, sy = o.scaleY * RES
      if (Math.abs(sx - 1) > 0.004 || Math.abs(sy - 1) > 0.004) {
        it.w = Math.max(48, Math.round((it.w + 2 * PAD) * sx - 2 * PAD)); it.h = Math.max(48, Math.round((it.h + 2 * PAD) * sy - 2 * PAD))
        this.refreshSlot(it)
      }
    } else if (it.kind === 'text') {
      it.w = Math.round(o.width * o.scaleX); it.size = Math.round(o.fontSize * o.scaleY); it.text = o.text
      o.set({ scaleX: 1, scaleY: 1, fontSize: it.size, width: it.w })
    } else {
      it.size = Math.round(o.width * o.scaleX); it.flipX = !!o.flipX; it.flipY = !!o.flipY
    }
  }
  syncAll() {
    const c = this.canvas!
    const order: Item[] = []
    c.getObjects().forEach((o: any) => { this.syncObj(o); const it = this.item(o.uid); if (it) order.push(it) })
    if (order.length === this.model.items.length) this.model.items = order
  }
  commit() {
    if (this.loading || !this.canvas) return
    clearTimeout(this.soon); this.soon = null
    this.syncAll()
    const s = JSON.stringify(this.model)
    if (s !== this.hist[this.hi]) {
      this.hist = this.hist.slice(0, this.hi + 1); this.hist.push(s)
      if (this.hist.length > 60) this.hist.shift()
      this.hi = this.hist.length - 1
      this.scheduleSave()
    }
    this.emit()
  }
  commitSoon() { clearTimeout(this.soon); this.soon = setTimeout(() => this.commit(), 450) }
  flush() { if (this.soon) this.commit() }
  async undo() { this.flush(); if (this.hi > 0) { this.hi--; await this.load(JSON.parse(this.hist[this.hi])) } }
  async redo() { this.flush(); if (this.hi < this.hist.length - 1) { this.hi++; await this.load(JSON.parse(this.hist[this.hi])) } }
  scheduleSave() { clearTimeout(this.autoT); this.autoT = setTimeout(() => this.saveAuto().catch(() => {}), 1200) }
  async saveAuto() {
    const st = useEditor.getState()
    const ids = st.photos.map((p) => p.id)
    await putPhotos(ids.map((id) => getPhoto(id)!).filter(Boolean).map((p) => ({ id: p.id, name: p.name, blob: p.blob })))
    await saveRecord({ id: autosaveId, name: st.projectName, updated: Date.now(), thumb: this.thumb(), model: this.model, photoIds: ids })
    useEditor.setState({ savedAt: Date.now() })
  }
  thumb() { return this.canvas ? this.canvas.toDataURL({ format: 'jpeg', quality: 0.7, multiplier: 240 / Math.max(this.model.w, this.model.h) }) : '' }

  // ---------- item updates ----------
  updateItem(id: string, patch: any, now = false) {
    const it: any = this.item(id), o = this.obj(id)
    if (!it || !o) return
    Object.assign(it, patch)
    if (it.kind === 'slot') { o.set({ opacity: it.opacity }); this.refreshSlot(it) }
    else if (it.kind === 'text') {
      this.applyText(o, it)
      if ('font' in patch) ensureFonts([it.font]).then(() => { o.initDimensions(); o.setCoords(); this.canvas?.requestRenderAll() })
      o.initDimensions(); o.setCoords()
    } else { o.set({ opacity: it.opacity, flipX: it.flipX, flipY: it.flipY, angle: it.a }); o.scale(it.size / (o.width || 100)); o.setCoords() }
    this.canvas?.requestRenderAll()
    if (now) this.commit(); else { this.emit(); this.commitSoon() }
  }
  async addItem(it: Item) {
    const o = await this.make(it)
    if (!o) return
    this.model.items.push(it); this.canvas!.add(o); this.canvas!.setActiveObject(o); this.canvas!.requestRenderAll(); this.commit()
  }
  addText(kind: 'heading' | 'subtitle' | 'caption' | 'date' | 'custom' | 'quote') {
    const W = this.model.w
    const P: any = {
      heading: ['Your title', 0.085, 'Pacifico'], subtitle: ['A little subtitle', 0.048, 'Quicksand'], caption: ['Write a caption…', 0.04, 'Caveat'],
      date: [new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }), 0.04, 'Special Elite'], custom: ['Your text', 0.05, 'Poppins'],
      quote: ['“Collect moments, not things.”', 0.05, 'Playfair Display'],
    }
    const [t, s, f] = P[kind]
    return this.addItem(makeText(t, W / 2, this.model.h / 2, W * s, f, '#3b3250', W * 0.72))
  }
  addSticker(svg: string, name: string) {
    const W = this.model.w
    const it: StickerItem = { kind: 'sticker', id: uid(), cx: W / 2, cy: this.model.h / 2, size: W * 0.18, a: 0, svg, flipX: false, flipY: false, opacity: 1, name }
    return this.addItem(it)
  }
  addSlot() {
    if (this.slots().length >= 10) return false
    const base = this.slots()[0]
    const s = Math.min(this.model.w, this.model.h) * 0.4
    const it = makeSlot({ cx: this.model.w / 2, cy: this.model.h / 2, w: s, h: s * 1.2, a: 0 }, base?.frame || { type: 'plain', border: 12, color: '#fff', radius: 8, shadow: 10 })
    it.photoId = this.unusedPhotoIds()[0] || null
    this.addItem(it); return true
  }
  async duplicate(id: string) {
    const it: any = this.item(id)
    if (!it || (it.kind === 'slot' && this.slots().length >= 10)) return
    const c = JSON.parse(JSON.stringify(it)); c.id = uid(); c.cx += 40; c.cy += 40
    await this.addItem(c)
  }
  remove(id: string) {
    const o = this.obj(id)
    if (!o) return
    this.canvas!.discardActiveObject(); this.canvas!.remove(o)
    this.model.items = this.model.items.filter((i) => i.id !== id)
    this.commit()
  }
  layer(id: string, op: 'front' | 'back' | 'up' | 'down') {
    const o = this.obj(id), c: any = this.canvas
    if (!o) return
    ;({ front: () => c.bringToFront(o), back: () => c.sendToBack(o), up: () => c.bringForward(o), down: () => c.sendBackwards(o) })[op]()
    this.commit()
  }
  select(id: string | null) {
    const o = id && this.obj(id)
    if (o) this.canvas!.setActiveObject(o); else this.canvas!.discardActiveObject()
    this.canvas!.requestRenderAll(); this.emit()
  }

  // ---------- photos ----------
  photoOrder() { return useEditor.getState().photos.map((p) => p.id) }
  unusedPhotoIds() { const used = new Set(this.slots().map((s) => s.photoId)); return this.photoOrder().filter((id) => !used.has(id)) }
  assignPhoto(slotId: string, photoId: string | null) { this.updateItem(slotId, { photoId, zoom: 1, px: 0, py: 0 }, true) }
  fillEmpty(all = false) {
    const ids = all ? this.photoOrder() : this.unusedPhotoIds()
    let k = 0
    this.slots().forEach((s) => { if ((all || !s.photoId) && k < ids.length) { s.photoId = ids[k++]; s.zoom = 1; s.px = s.py = 0; this.refreshSlot(s) } })
    this.commit()
  }
  photoRemoved(id: string) {
    this.slots().forEach((s) => { if (s.photoId === id) { s.photoId = null; this.refreshSlot(s) } })
    this.commit()
  }
  photoReplaced(oldId: string, newId: string) {
    this.slots().forEach((s) => { if (s.photoId === oldId) { s.photoId = newId; this.refreshSlot(s) } })
    this.commit()
  }
  resetPhoto(id: string) { this.updateItem(id, { zoom: 1, px: 0, py: 0, flipH: false, flipV: false, fit: false, filter: 'original', adj: { brightness: 0, contrast: 0, saturation: 0, exposure: 0, temperature: 0, tint: 0, sharpness: 0, blur: 0, highlights: 0, shadows: 0, vignette: 0 } }, true) }

  // ---------- project-level ----------
  async applyTemplate(tpl: Template, fresh = false) {
    const m = buildModel(tpl, this.photoOrder())
    if (fresh) await this.reset(m); else { await this.load(m); this.commit() }
  }
  async relayout(patch: Partial<LayoutState>) {
    const L = { ...this.model.layout, ...patch }
    L.n = clampCount(L.id, L.n)
    const geos = computeSlots(L, this.model.w, this.model.h)
    this.syncAll()
    const old = this.slots(), others = this.model.items.filter((i) => i.kind !== 'slot')
    const frame = old[0]?.frame
    const free = this.unusedPhotoIds()
    const slots = geos.map((g, i) => {
      const s = old[i] ? { ...old[i], ...g, zoom: 1, px: 0, py: 0 } : makeSlot(g, frame || { type: 'plain', border: 12, color: '#fff', radius: 8, shadow: 10 })
      if (!old[i]) s.photoId = free.shift() || null
      return s
    })
    this.model = { ...this.model, layout: L, items: [...slots, ...others] }
    await this.load(this.model); this.commit()
  }
  async setCanvasSize(w: number, h: number) {
    w = Math.round(Math.min(8000, Math.max(200, w))); h = Math.round(Math.min(8000, Math.max(200, h)))
    this.syncAll()
    const sx = w / this.model.w, sy = h / this.model.h, s = Math.min(sx, sy)
    this.model.items.forEach((it: any) => {
      it.cx *= sx; it.cy *= sy
      if (it.kind === 'slot') { it.w *= sx; it.h *= sy } else if (it.kind === 'text') { it.size *= s; it.w *= sx } else it.size *= s
    })
    this.model.w = w; this.model.h = h
    await this.load(this.model); this.commit()
  }
  async setFrameAll(patch: any) { this.slots().forEach((s) => { s.frame = { ...s.frame, ...patch }; this.refreshSlot(s) }); this.commit() }

  // ---------- export ----------
  async exportBlob(format: 'png' | 'jpeg' | 'webp', m: number, quality: number, transparent: boolean, bgColor: string): Promise<Blob> {
    const c = this.canvas!
    c.discardActiveObject()
    this.loading = true
    try {
      this.slots().forEach((s) => this.refreshSlot(s, m))
      await this.applyBg(Math.min(m, 4))
      if (transparent) { c.backgroundColor = ''; c.backgroundImage = undefined as any }
      else if (this.model.bg.type === 'transparent' || format === 'jpeg') { if (this.model.bg.type === 'transparent') c.backgroundColor = bgColor }
      c.renderAll()
      const cv: HTMLCanvasElement = (c as any).toCanvasElement(m)
      const blob: Blob | null = await new Promise((res) => cv.toBlob(res, 'image/' + format, quality))
      cv.width = cv.height = 0
      if (!blob) throw new Error('Your browser could not create the image (the export may be too large).')
      return blob
    } finally {
      this.slots().forEach((s) => this.refreshSlot(s))
      await this.applyBg(1)
      this.loading = false
      c.requestRenderAll()
    }
  }
}
export const engine = new Engine()
export { TEMPLATES, DEFAULT_TEMPLATE, LAYOUTS, stickerSvg }
