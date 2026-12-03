import { useEffect, useState } from 'react'
import { CheckCircle2, Download, Loader2 } from 'lucide-react'
import { engine } from '../../canvas/engine'
import { useEditor } from '../../store/editorStore'
import { Modal } from '../common/Common'
import { fileName, renderExport, resolveSize, saveBlob } from '../../services/exportService'
import { fmtBytes } from '../../utils/ids'

const SCALES: [string, string, number][] = [['1', 'Standard (1×)', 1], ['2', '2× HD', 2], ['3', '3× Ultra HD', 3], ['4', '4× High resolution', 4], ['custom', 'Custom width', 0]]

export function ExportDialog() {
  const { model, projectName } = useEditor()
  const close = () => useEditor.setState({ modal: null })
  const [format, setFormat] = useState<'png' | 'jpeg' | 'webp'>('png')
  const [sc, setSc] = useState('2'), [cwidth, setCwidth] = useState(2000)
  const [quality, setQuality] = useState(92), [transparent, setTransparent] = useState(false), [bgColor, setBgColor] = useState('#ffffff')
  const [preview, setPreview] = useState<string | null>(null), [busy, setBusy] = useState(false), [done, setDone] = useState<string | null>(null), [err, setErr] = useState<string | null>(null)
  if (!model) return null
  const scale = SCALES.find((s) => s[0] === sc)![2]
  const size = resolveSize(model.w, model.h, { scale, width: sc === 'custom' ? cwidth : undefined })
  const canAlpha = format !== 'jpeg'
  const opts = { format, scale, width: sc === 'custom' ? cwidth : undefined, quality, transparent: transparent && canAlpha, bgColor }

  useEffect(() => {
    let url: string | null = null, dead = false
    const t = setTimeout(async () => {
      try {
        const m = Math.min(0.6, 900 / Math.max(model.w, model.h))
        const b = await engine.exportBlob(format === 'webp' ? 'png' : format, m, quality / 100, opts.transparent, bgColor)
        if (!dead) { url = URL.createObjectURL(b); setPreview((p) => { if (p) URL.revokeObjectURL(p); return url }) }
      } catch { /* preview is best-effort */ }
    }, 400)
    return () => { dead = true; clearTimeout(t) }
  }, [format, quality, transparent, bgColor])
  useEffect(() => () => { setPreview((p) => { if (p) URL.revokeObjectURL(p); return null }) }, [])

  const go = async () => {
    setBusy(true); setErr(null); setDone(null)
    await new Promise((r) => setTimeout(r, 60)) // let the progress state paint
    try {
      const r = await renderExport(opts)
      let fmt = format
      if (format === 'webp' && r.blob.type !== 'image/webp') { fmt = 'png'; useEditor.getState().notify('This browser cannot save WebP, so a PNG was saved instead.', 'info') }
      saveBlob(r.blob, fileName(projectName, fmt))
      setDone(`${r.w} × ${r.h}px · ${fmtBytes(r.blob.size)}${r.limited ? ' — reduced to the largest size your device can render' : ''}`)
    } catch (e: any) { setErr(e?.message || 'Export failed. Try a smaller size.') }
    setBusy(false)
  }
  return (
    <Modal title="Export your design" onClose={close} wide>
      <div className="grid gap-5 md:grid-cols-2">
        <div className={`grid min-h-[200px] place-items-center rounded-2xl p-3 ${opts.transparent || model.bg.type === 'transparent' ? 'checker' : 'bg-lavender/40'}`}>
          {preview ? <img src={preview} alt="Export preview" className="max-h-[50dvh] max-w-full rounded-lg shadow-soft" /> : <Loader2 className="animate-spin text-lavDeep" />}
        </div>
        <div>
          <div className="label">Format</div>
          <div className="mb-3 flex gap-1.5">{(['png', 'jpeg', 'webp'] as const).map((f) => <button key={f} className={`chip flex-1 py-2 ${format === f ? 'on' : ''}`} onClick={() => setFormat(f)}>{f === 'jpeg' ? 'JPG' : f.toUpperCase()}</button>)}</div>
          <div className="label">Resolution</div>
          <select className="field mb-1" value={sc} onChange={(e) => setSc(e.target.value)} aria-label="Resolution">{SCALES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          {sc === 'custom' && <input className="field mb-1" type="number" min={200} max={16000} value={cwidth} onChange={(e) => setCwidth(+e.target.value)} aria-label="Custom width in pixels" />}
          <div className="mb-3 text-xs text-mute">Output: {size.w} × {size.h}px{size.limited && ' (limited by device memory)'}</div>
          {format !== 'png' && <><div className="label">Quality {quality}%</div><input type="range" min={40} max={100} value={quality} onChange={(e) => setQuality(+e.target.value)} className="mb-3" aria-label="Quality" /></>}
          <label className={`mb-2 flex items-center gap-2 text-sm font-semibold ${canAlpha ? '' : 'opacity-40'}`}><input type="checkbox" disabled={!canAlpha} checked={transparent && canAlpha} onChange={(e) => setTransparent(e.target.checked)} /> Transparent background (PNG / WebP)</label>
          <div className="mb-4 flex items-center gap-2 text-xs font-semibold">Fill colour for transparent areas <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} aria-label="Background colour for export" /></div>
          <button className="btn-primary w-full py-3" disabled={busy} onClick={go}>{busy ? <><Loader2 size={18} className="animate-spin" /> Rendering…</> : <><Download size={18} /> Download</>}</button>
          {done && <div className="mt-3 flex items-start gap-2 rounded-2xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700"><CheckCircle2 size={18} className="mt-0.5 shrink-0" /><span>Your design is ready — saved to your downloads! <span className="font-normal">{done}</span></span></div>}
          {err && <div className="mt-3 rounded-2xl bg-red-50 p-3 text-sm font-semibold text-red-700">{err}</div>}
          <p className="mt-3 text-xs text-mute">Only the design is exported, rendered fresh at full resolution — never a screenshot of the editor.</p>
        </div>
      </div>
    </Modal>
  )
}
