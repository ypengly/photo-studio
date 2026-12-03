import type { PointerEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { engine } from '../../canvas/engine'
import { useEditor } from '../../store/editorStore'
import { Modal, Slider } from '../common/Common'
import { applyEffects, drawCover } from '../../features/photo-editing/render'
import { getPhoto } from '../../services/imageService'
import { clamp } from '../../utils/ids'
import type { SlotItem } from '../../types'

const RATIOS: [string, string, number | null][] = [['cur', 'Current frame', null], ['orig', 'Original', null], ['sq', 'Square 1:1', 1], ['45', '4:5', 4 / 5], ['34', '3:4', 3 / 4], ['169', '16:9', 16 / 9], ['916', '9:16', 9 / 16], ['23', '2:3', 2 / 3], ['custom', 'Custom', null]]

export function CropDialog() {
  const { cropId, model } = useEditor()
  const close = () => useEditor.setState({ modal: null, cropId: null })
  const it = model?.items.find((i) => i.id === cropId) as SlotItem | undefined
  const photo = getPhoto(it?.photoId ?? null)
  const [ratio, setRatio] = useState('cur'), [cw, setCw] = useState(4), [ch, setCh] = useState(3)
  const [v, setV] = useState({ zoom: it?.zoom ?? 1, px: it?.px ?? 0, py: it?.py ?? 0, fit: it?.fit ?? false })
  const cv = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  if (!it || !photo) return null
  const ar = ratio === 'cur' ? it.w / it.h : ratio === 'orig' ? photo.w / photo.h : ratio === 'custom' ? Math.max(0.1, cw) / Math.max(0.1, ch) : RATIOS.find((r) => r[0] === ratio)![2]!
  const MAX = Math.min(360, window.innerWidth - 70)
  const pw = ar >= 1 ? MAX : MAX * ar, ph = pw / ar

  useEffect(() => {
    const c = cv.current!, d = 2
    c.width = pw * d; c.height = ph * d
    const x = c.getContext('2d')!
    x.fillStyle = '#f3ecfa'; x.fillRect(0, 0, c.width, c.height)
    x.save(); x.scale(d, d); drawCover(x, photo.src, pw, ph, { ...v, flipH: it.flipH, flipV: it.flipV }); x.restore()
    applyEffects(c, it.adj, it.filter)
  }, [pw, ph, v, photo])

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y
    drag.current = { x: e.clientX, y: e.clientY }
    const base = v.fit ? Math.min(pw / photo.w, ph / photo.h) : Math.max(pw / photo.w, ph / photo.h), s = base * v.zoom
    const mx = Math.max(0, (photo.w * s - pw) / 2), my = Math.max(0, (photo.h * s - ph) / 2)
    setV((o) => ({ ...o, px: mx ? clamp(o.px + ((it.flipH ? -1 : 1) * dx) / mx, -1, 1) : 0, py: my ? clamp(o.py + ((it.flipV ? -1 : 1) * dy) / my, -1, 1) : 0 }))
  }
  const ok = () => {
    const area = it.w * it.h, w = Math.round(Math.sqrt(area * ar)), h = Math.round(w / ar)
    engine.updateItem(it.id, { w, h, ...v }, true); close()
  }
  return (
    <Modal title="Crop & position" onClose={close}>
      <div className="mb-3 flex flex-wrap gap-1.5">{RATIOS.map(([k, l]) => <button key={k} className={`chip ${ratio === k ? 'on' : ''}`} onClick={() => setRatio(k)}>{l}</button>)}</div>
      {ratio === 'custom' && <div className="mb-3 flex items-center gap-2"><input className="field w-20" type="number" min={1} value={cw} onChange={(e) => setCw(+e.target.value)} aria-label="Ratio width" />:<input className="field w-20" type="number" min={1} value={ch} onChange={(e) => setCh(+e.target.value)} aria-label="Ratio height" /></div>}
      <div className="mb-3 grid place-items-center rounded-2xl bg-lavender/40 p-3">
        <canvas ref={cv} style={{ width: pw, height: ph, touchAction: 'none' }} className="cursor-grab rounded-lg shadow-soft active:cursor-grabbing"
          onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; (e.target as Element).setPointerCapture(e.pointerId) }} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)} />
        <p className="mt-2 text-xs text-mute">Drag the photo to reposition it</p>
      </div>
      <Slider label="Zoom" value={v.zoom} min={v.fit ? 0.3 : 1} max={4} step={0.01} onChange={(z) => setV((o) => ({ ...o, zoom: z }))} onReset={() => setV((o) => ({ ...o, zoom: 1, px: 0, py: 0 }))} />
      <label className="mb-4 flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={v.fit} onChange={(e) => setV((o) => ({ ...o, fit: e.target.checked, zoom: 1, px: 0, py: 0 }))} /> Fit whole photo inside the frame</label>
      <div className="flex gap-2"><button className="btn-soft flex-1" onClick={close}>Cancel</button><button className="btn-primary flex-1" onClick={ok}>Apply</button></div>
    </Modal>
  )
}
