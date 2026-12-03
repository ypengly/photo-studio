import { useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Image as ImgIcon, LayoutGrid, LayoutTemplate, Palette, Plus, Replace, Shuffle, Smile, Trash2, Type, Wand2, X } from 'lucide-react'
import { engine } from '../../canvas/engine'
import { useEditor } from '../../store/editorStore'
import { TemplateBrowser } from '../templates/TemplateThumb'
import { UploadZone } from '../upload/UploadZone'
import { deletePhoto, movePhoto, replacePhoto } from '../../features/photo-editing/photos'
import { LAYOUTS } from '../../data/layouts'
import { CANVAS_FORMATS } from '../../data/templates'
import { STICKERS } from '../../data/stickers'
import { Slider, Swatch } from '../common/Common'
import { PropertiesPanel } from './PropertiesPanel'
import { appConfig } from '../../config/appConfig'
import type { Bg } from '../../types'

const TABS = [['templates', 'Templates', LayoutTemplate], ['photos', 'Photos', ImgIcon], ['layout', 'Layout', LayoutGrid], ['elements', 'Elements', Smile], ['text', 'Text', Type], ['bg', 'Background', Palette], ['edit', 'Edit', Wand2]] as const

export function LeftPanel() {
  const { tab, panelOpen } = useEditor()
  const set = useEditor((s) => s.set)
  return (
    <aside className="order-2 flex flex-col-reverse border-t border-white/70 bg-cream/95 lg:order-1 lg:w-[400px] lg:flex-row lg:border-r lg:border-t-0">
      <nav className="hide-scroll flex shrink-0 overflow-x-auto lg:w-[78px] lg:flex-col lg:gap-1 lg:overflow-y-auto lg:p-2" role="tablist">
        {TABS.map(([id, label, Icon]) => (
          <button key={id} role="tab" aria-selected={tab === id && panelOpen} onClick={() => set(tab === id && panelOpen && window.innerWidth < 1024 ? { panelOpen: false } : { tab: id, panelOpen: true })}
            className={`flex min-w-[64px] flex-1 flex-col items-center gap-0.5 px-2 py-2 text-[11px] font-bold transition lg:flex-none lg:rounded-2xl ${id === 'edit' ? 'lg:hidden' : ''} ${tab === id && panelOpen ? 'bg-lavender text-lavDeep' : 'text-mute hover:bg-lavender/50'}`}>
            <Icon size={20} />{label}
          </button>
        ))}
      </nav>
      <div className={`thin-scroll max-h-[44dvh] overflow-y-auto p-3 lg:max-h-none lg:min-w-0 lg:flex-1 ${panelOpen ? '' : 'hidden lg:block'}`}>
        {tab === 'templates' && <><h3 className="section-title">Templates</h3><TemplateBrowser compact onPick={(t) => { engine.applyTemplate(t); useEditor.getState().notify(`Applied “${t.name}” — undo any time`, 'ok') }} /></>}
        {tab === 'photos' && <PhotosPanel />}
        {tab === 'layout' && <LayoutPanel />}
        {tab === 'elements' && <ElementsPanel />}
        {tab === 'text' && <TextPanel />}
        {tab === 'bg' && <BackgroundPanel />}
        {tab === 'edit' && <div className="lg:hidden"><PropertiesPanel /></div>}
      </div>
    </aside>
  )
}

function PhotosPanel() {
  const photos = useEditor((s) => s.photos)
  const rep = useRef<HTMLInputElement>(null)
  const [target, setTarget] = useState('')
  const used = new Set(engine.model?.items.map((i: any) => i.photoId))
  const selId = useEditor((s) => s.selId), model = useEditor((s) => s.model)
  const sel: any = model?.items.find((i) => i.id === selId)
  const place = (pid: string) => {
    if (sel?.kind === 'slot') engine.assignPhoto(sel.id, pid)
    else { const e = engine.slots().find((s) => !s.photoId); if (e) engine.assignPhoto(e.id, pid); else useEditor.getState().notify('Select a photo frame on the canvas first, then tap a photo.', 'info') }
  }
  return (
    <div>
      <h3 className="section-title">Your photos <span className="font-semibold text-mute">({photos.length}/{appConfig.maxPhotos})</span></h3>
      <UploadZone />
      {photos.length > 0 && <>
        <p className="mb-2 mt-3 text-xs text-mute">Tap a photo to place it in the selected frame (or the next empty one).</p>
        <div className="grid grid-cols-2 gap-2">
          {photos.map((p, i) => (
            <div key={p.id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
              <button className="relative block aspect-square w-full" onClick={() => place(p.id)} aria-label={`Place ${p.name}`}>
                <img src={p.url} alt={p.name} className="h-full w-full object-cover" />
                {used.has(p.id) && <span className="absolute left-1 top-1 rounded-full bg-lavDeep px-2 text-[10px] font-bold text-white">in use</span>}
              </button>
              <div className="flex items-center justify-between px-1 py-1">
                <button className="icon-btn h-7 w-7" disabled={i === 0} onClick={() => movePhoto(p.id, -1)} aria-label="Move earlier"><ArrowUp size={14} className="-rotate-90" /></button>
                <button className="icon-btn h-7 w-7" disabled={i === photos.length - 1} onClick={() => movePhoto(p.id, 1)} aria-label="Move later"><ArrowDown size={14} className="-rotate-90" /></button>
                <button className="icon-btn h-7 w-7" onClick={() => { setTarget(p.id); rep.current?.click() }} aria-label="Replace photo"><Replace size={14} /></button>
                <button className="icon-btn h-7 w-7 text-red-500" onClick={() => deletePhoto(p.id)} aria-label="Remove photo"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
        <button className="btn-soft mt-3 w-full" onClick={() => engine.fillEmpty(true)}><Shuffle size={16} /> Fill frames in this order</button>
        <input ref={rep} hidden type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f && target) replacePhoto(target, f); e.target.value = '' }} />
      </>}
    </div>
  )
}

function LayoutPanel() {
  const model = useEditor((s) => s.model)
  const [cw, setCw] = useState(''), [ch, setCh] = useState('')
  if (!model) return null
  const L = model.layout, def = LAYOUTS[L.id] || LAYOUTS.grid
  const cur = Object.entries(CANVAS_FORMATS).find(([, f]) => f.w === model.w && f.h === model.h)?.[0] || 'custom'
  return (
    <div>
      <h3 className="section-title">Layout</h3>
      <div className="grid grid-cols-3 gap-1.5">{Object.entries(LAYOUTS).map(([id, l]) => <button key={id} onClick={() => engine.relayout({ id })} className={`chip py-2 text-center ${L.id === id ? 'on' : ''}`}>{l.label}</button>)}</div>
      <h3 className="section-title">Number of photo frames</h3>
      <div className="flex flex-wrap gap-1.5">{Array.from({ length: 10 }, (_, i) => i + 1).map((n) => <button key={n} disabled={n < def.min || n > def.max} onClick={() => engine.relayout({ n })} className={`chip h-9 w-9 p-0 disabled:opacity-30 ${model.items.filter((i) => i.kind === 'slot').length === n ? 'on' : ''}`}>{n}</button>)}</div>
      <p className="mt-1 text-xs text-mute">{def.label} works with {def.min}–{def.max} photos. Your photos are kept when you switch.</p>
      <div className="mt-3"><Slider label="Spacing" value={L.gap} min={0} max={60} onChange={(v) => engine.relayout({ gap: v })} /></div>
      <button className="btn-soft w-full" onClick={() => engine.relayout({ seed: L.seed + 1 })}><Shuffle size={16} /> Shuffle arrangement</button>
      <button className="btn-soft mt-2 w-full" onClick={() => engine.addSlot() || useEditor.getState().notify('10 frames is the maximum.', 'info')}><Plus size={16} /> Add a free photo frame</button>
      <h3 className="section-title">Canvas size</h3>
      <select className="field" value={cur} onChange={(e) => { const f = CANVAS_FORMATS[e.target.value]; if (f) engine.setCanvasSize(f.w, f.h) }} aria-label="Canvas size">
        {Object.entries(CANVAS_FORMATS).map(([k, f]) => <option key={k} value={k}>{f.label}</option>)}<option value="custom">Custom ({model.w} × {model.h})</option>
      </select>
      <div className="mt-2 flex items-end gap-2">
        <div><label className="label">Width</label><input className="field" inputMode="numeric" placeholder={String(model.w)} value={cw} onChange={(e) => setCw(e.target.value.replace(/\D/g, ''))} /></div>
        <div><label className="label">Height</label><input className="field" inputMode="numeric" placeholder={String(model.h)} value={ch} onChange={(e) => setCh(e.target.value.replace(/\D/g, ''))} /></div>
        <button className="btn-primary" onClick={() => { engine.setCanvasSize(+cw || model.w, +ch || model.h); setCw(''); setCh('') }}>Set</button>
      </div>
    </div>
  )
}

function ElementsPanel() {
  const [cat, setCat] = useState(0)
  return (
    <div>
      <h3 className="section-title">Stickers & decorations</h3>
      <div className="hide-scroll -mx-1 mb-2 flex gap-1.5 overflow-x-auto px-1">{STICKERS.map((c, i) => <button key={c.name} onClick={() => setCat(i)} className={`chip shrink-0 ${cat === i ? 'on' : ''}`}>{c.name}</button>)}</div>
      <div className="grid grid-cols-4 gap-2">
        {STICKERS[cat].items.map((s) => <button key={s.id} onClick={() => engine.addSticker(s.svg, s.key)} className="aspect-square rounded-2xl bg-white p-2 shadow-sm transition hover:scale-105" aria-label={`Add ${s.key}`} dangerouslySetInnerHTML={{ __html: s.svg.replace('width="100" height="100"', 'width="100%" height="100%"') }} />)}
      </div>
    </div>
  )
}

function TextPanel() {
  const items: [string, any][] = [['Add heading', 'heading'], ['Add subtitle', 'subtitle'], ['Add caption', 'caption'], ['Add date', 'date'], ['Add custom text', 'custom'], ['Add a quote', 'quote']]
  return (
    <div>
      <h3 className="section-title">Text</h3>
      <div className="grid gap-2">{items.map(([l, k]) => <button key={k} className="btn-soft justify-start" onClick={() => engine.addText(k)}><Plus size={16} />{l}</button>)}</div>
      <p className="mt-3 text-xs text-mute">Double-click text on the canvas to type, or use the Edit panel for fonts, colours and spacing. Add as many as you like.</p>
    </div>
  )
}

const BG_SETS: Record<string, Bg[]> = {
  Pastel: ['#ffe3ee', '#e6dcff', '#d8ecff', '#fff1b8', '#d9f5e5', '#ffdcc8'].map((c) => ({ type: 'solid', c1: c, c2: c, angle: 0 })),
  Cream: ['#fffaf3', '#fdf3e1', '#f7ecd9', '#fff6e8'].map((c) => ({ type: 'solid', c1: c, c2: c, angle: 0 })),
  Pink: ['#ffd9e8', '#ffb3d1', '#ff9ec4', '#fff0f6'].map((c) => ({ type: 'solid', c1: c, c2: c, angle: 0 })),
  Lavender: ['#e6dcff', '#d3c3ff', '#c4b0f5', '#f3edff'].map((c) => ({ type: 'solid', c1: c, c2: c, angle: 0 })),
  'Sky blue': ['#d8ecff', '#bfe0ff', '#a9d6f5', '#eef7ff'].map((c) => ({ type: 'solid', c1: c, c2: c, angle: 0 })),
  'Vintage paper': [['paper', '#efe2c8'], ['paper', '#e9dcc3'], ['kraft', '#d9bf96'], ['linen', '#f2e9da']].map(([k, c]) => ({ type: 'texture', kind: k, c1: c, c2: c, angle: 0 })),
  'Textured paper': [['lines', '#fffdf5'], ['grid', '#fffef9'], ['dots', '#fff7fb'], ['paper', '#f6f0e6']].map(([k, c]) => ({ type: 'texture', kind: k, c1: c, c2: c, angle: 0 })),
  Minimal: ['#ffffff', '#f4f4f6', '#e9e9ee', '#2b2630'].map((c) => ({ type: 'solid', c1: c, c2: c, angle: 0 })),
  Gradient: [['#ffe3ee', '#e6dcff'], ['#bfe9ff', '#fff3b0'], ['#ffd9e4', '#ff9fb8'], ['#dfe8ff', '#f5e1ff'], ['#d9f5e5', '#d8ecff'], ['#3d2340', '#7a2f5a']].map(([a, b]) => ({ type: 'gradient', c1: a, c2: b, angle: 90 })),
  'Solid colors': ['#ffffff', '#000000', '#ff7a8a', '#ffc94d', '#7ed6a8', '#6aa9ff', '#8b6bd6', '#ff9ec4'].map((c) => ({ type: 'solid', c1: c, c2: c, angle: 0 })),
}
const prev = (b: Bg) => b.type === 'gradient' ? `linear-gradient(135deg,${b.c1},${b.c2})` : b.type === 'texture' ? `${b.c1} repeating-linear-gradient(0deg,transparent 0 9px,rgba(110,140,200,.3) 9px 10px)` : b.c1

function BackgroundPanel() {
  const model = useEditor((s) => s.model)
  const file = useRef<HTMLInputElement>(null)
  if (!model) return null
  const b = model.bg
  const same = (x: Bg) => x.type === b.type && x.c1 === b.c1 && x.c2 === b.c2 && x.kind === b.kind
  const upload = (f?: File) => {
    if (!f) return
    const img = new Image(), url = URL.createObjectURL(f)
    img.onload = () => {
      const k = Math.min(1, 2400 / Math.max(img.width, img.height)), cv = document.createElement('canvas')
      cv.width = img.width * k; cv.height = img.height * k; cv.getContext('2d')!.drawImage(img, 0, 0, cv.width, cv.height)
      engine.setBg({ type: 'image', c1: '#ffffff', c2: '#ffffff', angle: 0, src: cv.toDataURL('image/jpeg', 0.88) }); URL.revokeObjectURL(url)
    }
    img.onerror = () => useEditor.getState().notify('That image could not be opened.', 'err')
    img.src = url
  }
  return (
    <div>
      <h3 className="section-title">Background</h3>
      {Object.entries(BG_SETS).map(([name, list]) => (
        <div key={name} className="mb-3"><div className="label">{name}</div><div className="flex flex-wrap gap-2">{list.map((x, i) => <Swatch key={i} color={prev(x)} active={same(x)} label={`${name} ${i + 1}`} onClick={() => engine.setBg({ ...x })} />)}</div></div>
      ))}
      <h3 className="section-title">Custom</h3>
      <div className="flex items-center gap-2 text-xs font-semibold">Colour <input type="color" value={b.c1.length === 7 ? b.c1 : '#ffffff'} onChange={(e) => engine.setBg({ ...b, type: b.type === 'transparent' || b.type === 'image' ? 'solid' : b.type, c1: e.target.value, c2: b.type === 'solid' ? e.target.value : b.c2 })} aria-label="Background colour" />
        {b.type === 'gradient' && <>to <input type="color" value={b.c2} onChange={(e) => engine.setBg({ ...b, c2: e.target.value })} aria-label="Gradient end colour" /></>}
      </div>
      <button className="btn-soft mt-2 w-full" onClick={() => engine.setBg({ type: 'gradient', c1: b.c1.length === 7 ? b.c1 : '#ffe3ee', c2: b.c2.length === 7 ? b.c2 : '#e6dcff', angle: 90 })}>Use gradient</button>
      {b.type === 'gradient' && <div className="mt-2"><Slider label="Gradient angle" value={b.angle} min={0} max={360} unit="°" onChange={(v) => { b.angle = v; engine.model.bg = b; engine.applyBg(); engine.commitSoon(); engine.emit() }} /></div>}
      <button className="btn-soft mt-2 w-full" onClick={() => file.current?.click()}><ImgIcon size={16} /> Use a photo as background</button>
      <input ref={file} hidden type="file" accept="image/*" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = '' }} />
      <button className={`btn-soft mt-2 w-full ${b.type === 'transparent' ? 'ring-2 ring-lavDeep' : ''}`} onClick={() => engine.setBg({ type: 'transparent', c1: '#ffffff', c2: '#ffffff', angle: 0 })}><X size={16} /> Transparent (checkerboard)</button>
    </div>
  )
}
