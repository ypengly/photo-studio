import { useEffect, useRef } from 'react'
import { AlignCenter, AlignLeft, AlignRight, Bold, ChevronsDown, ChevronsUp, Copy, Crop, FlipHorizontal, FlipVertical, Italic, MoveDown, MoveUp, RotateCcw, Trash2, Underline, X } from 'lucide-react'
import { engine } from '../../canvas/engine'
import { useEditor } from '../../store/editorStore'
import { Slider } from '../common/Common'
import { ADJUSTMENTS, DEFAULT_ADJ, FILTERS } from '../../data/filters'
import { FONTS } from '../../data/fonts'
import { applyEffects, drawCover } from '../../features/photo-editing/render'
import { getPhoto } from '../../services/imageService'
import type { SlotItem, StickerItem, TextItem } from '../../types'

const up = (id: string, p: any) => engine.updateItem(id, p)
const now = (id: string, p: any) => engine.updateItem(id, p, true)

function Actions({ id, dup = true }: { id: string; dup?: boolean }) {
  return (
    <div className="mt-4 border-t border-lavender pt-3">
      <div className="label">Layer</div>
      <div className="mb-2 flex gap-1">
        <button className="icon-btn" onClick={() => engine.layer(id, 'front')} aria-label="Bring to front" title="Bring to front"><ChevronsUp size={18} /></button>
        <button className="icon-btn" onClick={() => engine.layer(id, 'up')} aria-label="Forward" title="Forward"><MoveUp size={18} /></button>
        <button className="icon-btn" onClick={() => engine.layer(id, 'down')} aria-label="Backward" title="Backward"><MoveDown size={18} /></button>
        <button className="icon-btn" onClick={() => engine.layer(id, 'back')} aria-label="Send to back" title="Send to back"><ChevronsDown size={18} /></button>
      </div>
      <div className="flex gap-2">
        {dup && <button className="btn-soft flex-1" onClick={() => engine.duplicate(id)}><Copy size={16} />Duplicate</button>}
        <button className="btn-soft flex-1 text-red-600" onClick={() => engine.remove(id)}><Trash2 size={16} />Delete</button>
      </div>
    </div>
  )
}

function FilterPreview({ id, photoId }: { id: string; photoId: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const p = getPhoto(photoId), cv = ref.current
    if (!p || !cv) return
    cv.width = cv.height = 64
    const x = cv.getContext('2d')!
    drawCover(x, p.src, 64, 64, { zoom: 1, px: 0, py: 0, flipH: false, flipV: false, fit: false })
    applyEffects(cv, DEFAULT_ADJ, id)
  }, [id, photoId])
  return <canvas ref={ref} className="h-14 w-14 rounded-xl" />
}

function SlotProps({ it }: { it: SlotItem }) {
  const photos = useEditor((s) => s.photos)
  const set = useEditor((s) => s.set)
  const f = it.frame
  const setFrame = (p: any) => up(it.id, { frame: { ...f, ...p } })
  return (
    <div>
      <h3 className="section-title">Photo frame</h3>
      <div className="mb-2 grid grid-cols-2 gap-2">
        <button className="btn-primary" disabled={!it.photoId} onClick={() => set({ modal: 'crop', cropId: it.id })}><Crop size={16} />Crop & adjust</button>
        <button className="btn-soft" disabled={!it.photoId} onClick={() => engine.resetPhoto(it.id)}><RotateCcw size={16} />Reset image</button>
        <button className="btn-soft" onClick={() => now(it.id, { flipH: !it.flipH })}><FlipHorizontal size={16} />Flip H</button>
        <button className="btn-soft" onClick={() => now(it.id, { flipV: !it.flipV })}><FlipVertical size={16} />Flip V</button>
        <button className="btn-soft col-span-2" onClick={() => now(it.id, { fit: !it.fit, zoom: 1, px: 0, py: 0 })}>{it.fit ? 'Image fit: whole photo — switch to fill' : 'Image fill — switch to fit whole photo'}</button>
      </div>
      <div className="label">Photo</div>
      <div className="hide-scroll mb-2 flex gap-2 overflow-x-auto">
        <button onClick={() => engine.assignPhoto(it.id, null)} className={`grid h-14 w-14 shrink-0 place-items-center rounded-xl border-2 bg-white ${!it.photoId ? 'border-lavDeep' : 'border-white'}`} aria-label="Empty frame"><X size={16} /></button>
        {photos.map((p) => <button key={p.id} onClick={() => engine.assignPhoto(it.id, p.id)} className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 ${it.photoId === p.id ? 'border-lavDeep' : 'border-white'}`}><img src={p.url} alt={p.name} className="h-full w-full object-cover" /></button>)}
      </div>
      <Slider label="Rotate" value={it.a} min={-180} max={180} unit="°" onChange={(v) => up(it.id, { a: v })} onReset={() => up(it.id, { a: 0 })} />
      <Slider label="Opacity" value={Math.round(it.opacity * 100)} min={10} max={100} unit="%" onChange={(v) => up(it.id, { opacity: v / 100 })} />

      {it.photoId && <>
        <h3 className="section-title">Filters</h3>
        <div className="hide-scroll -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {FILTERS.map((x) => (
            <button key={x.id} onClick={() => now(it.id, { filter: x.id })} className={`shrink-0 text-center text-[10px] font-bold ${it.filter === x.id ? 'text-lavDeep' : 'text-mute'}`}>
              <div className={`rounded-xl border-2 ${it.filter === x.id ? 'border-lavDeep' : 'border-transparent'}`}><FilterPreview id={x.id} photoId={it.photoId!} /></div>{x.name}
            </button>
          ))}
        </div>
        <h3 className="section-title flex items-center justify-between">Adjustments <button className="text-xs font-semibold text-lavDeep" onClick={() => now(it.id, { adj: { ...DEFAULT_ADJ }, filter: 'original' })}>Reset all</button></h3>
        {ADJUSTMENTS.map((a) => <Slider key={a.key} label={a.label} value={it.adj[a.key]} min={a.min} max={a.max} onChange={(v) => up(it.id, { adj: { ...it.adj, [a.key]: v } })} onReset={() => up(it.id, { adj: { ...it.adj, [a.key]: 0 } })} />)}
      </>}

      <h3 className="section-title">Frame style</h3>
      <select className="field mb-2" value={f.type} onChange={(e) => setFrame({ type: e.target.value })} aria-label="Frame type">
        {['plain:Classic', 'round:Rounded', 'circle:Circle', 'polaroid:Polaroid', 'film:Film', 'stamp:Postage stamp'].map((s) => { const [v, l] = s.split(':'); return <option key={v} value={v}>{l}</option> })}
      </select>
      <Slider label="Border thickness" value={f.border} min={0} max={50} onChange={(v) => setFrame({ border: v })} />
      <Slider label="Corner radius" value={f.radius} min={0} max={120} onChange={(v) => setFrame({ radius: v })} />
      <Slider label="Shadow" value={f.shadow} min={0} max={40} onChange={(v) => setFrame({ shadow: v })} />
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold">Border colour <input type="color" value={f.color} onChange={(e) => setFrame({ color: e.target.value })} aria-label="Border colour" /></div>
      <button className="btn-soft w-full" onClick={() => engine.setFrameAll({ type: f.type, border: f.border, radius: f.radius, shadow: f.shadow, color: f.color })}>Apply this frame to all photos</button>
      <Actions id={it.id} />
    </div>
  )
}

function TextProps({ it }: { it: TextItem }) {
  const tg = (k: keyof TextItem) => ({ className: `icon-btn ${it[k] ? 'on' : ''}`, onClick: () => now(it.id, { [k]: !it[k] }), 'aria-pressed': !!it[k] })
  return (
    <div>
      <h3 className="section-title">Text</h3>
      <textarea className="field mb-2" rows={3} value={it.text} onChange={(e) => up(it.id, { text: e.target.value })} aria-label="Text content" />
      <label className="label">Font</label>
      <select className="field mb-2" value={it.font} onChange={(e) => now(it.id, { font: e.target.value })} style={{ fontFamily: it.font }}>{FONTS.map((f) => <option key={f.name} value={f.name} style={{ fontFamily: f.name }}>{f.label}</option>)}</select>
      <div className="mb-2 flex flex-wrap items-center gap-1">
        <button {...tg('bold')} aria-label="Bold"><Bold size={17} /></button><button {...tg('italic')} aria-label="Italic"><Italic size={17} /></button><button {...tg('underline')} aria-label="Underline"><Underline size={17} /></button>
        <span className="mx-1 h-5 w-px bg-lavender" />
        {([['left', AlignLeft], ['center', AlignCenter], ['right', AlignRight]] as const).map(([a, I]) => <button key={a} className={`icon-btn ${it.align === a ? 'on' : ''}`} onClick={() => now(it.id, { align: a })} aria-label={`Align ${a}`}><I size={17} /></button>)}
      </div>
      <div className="mb-3 flex items-center gap-3 text-xs font-semibold">Colour <input type="color" value={it.color} onChange={(e) => up(it.id, { color: e.target.value })} aria-label="Text colour" />
        Background <input type="color" value={it.bg || '#ffffff'} onChange={(e) => up(it.id, { bg: e.target.value })} aria-label="Text background" />{it.bg && <button className="text-lavDeep" onClick={() => now(it.id, { bg: '' })}>none</button>}</div>
      <Slider label="Size" value={it.size} min={10} max={400} onChange={(v) => up(it.id, { size: v })} />
      <Slider label="Letter spacing" value={it.spacing} min={-10} max={60} onChange={(v) => up(it.id, { spacing: v })} onReset={() => up(it.id, { spacing: 0 })} />
      <Slider label="Line spacing" value={it.lineH} min={0.6} max={3} step={0.05} onChange={(v) => up(it.id, { lineH: v })} onReset={() => up(it.id, { lineH: 1.15 })} />
      <Slider label="Opacity" value={Math.round(it.opacity * 100)} min={10} max={100} unit="%" onChange={(v) => up(it.id, { opacity: v / 100 })} />
      <Slider label="Rotate" value={it.a} min={-180} max={180} unit="°" onChange={(v) => up(it.id, { a: v })} onReset={() => up(it.id, { a: 0 })} />
      <label className="mt-1 flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={it.shadow} onChange={(e) => now(it.id, { shadow: e.target.checked })} /> Text shadow</label>
      <Actions id={it.id} />
    </div>
  )
}

function StickerProps({ it }: { it: StickerItem }) {
  return (
    <div>
      <h3 className="section-title">Sticker</h3>
      <Slider label="Size" value={it.size} min={20} max={900} onChange={(v) => up(it.id, { size: v })} />
      <Slider label="Rotate" value={it.a} min={-180} max={180} unit="°" onChange={(v) => up(it.id, { a: v })} onReset={() => up(it.id, { a: 0 })} />
      <Slider label="Opacity" value={Math.round(it.opacity * 100)} min={10} max={100} unit="%" onChange={(v) => up(it.id, { opacity: v / 100 })} />
      <div className="grid grid-cols-2 gap-2"><button className="btn-soft" onClick={() => now(it.id, { flipX: !it.flipX })}><FlipHorizontal size={16} />Flip H</button><button className="btn-soft" onClick={() => now(it.id, { flipY: !it.flipY })}><FlipVertical size={16} />Flip V</button></div>
      <Actions id={it.id} />
    </div>
  )
}

export function PropertiesPanel() {
  const { model, selId } = useEditor()
  const it = model?.items.find((i) => i.id === selId)
  return (
    <div className="thin-scroll h-full overflow-y-auto p-3">
      {!it && <div className="py-6 text-center text-sm text-mute"><div className="mb-1 font-display text-lg font-semibold text-ink">Nothing selected</div>Tap a photo, text or sticker on the canvas to edit it.<br />Double-click a photo to crop it.</div>}
      {it?.kind === 'slot' && <SlotProps it={it} />}
      {it?.kind === 'text' && <TextProps it={it} />}
      {it?.kind === 'sticker' && <StickerProps it={it} />}
    </div>
  )
}
