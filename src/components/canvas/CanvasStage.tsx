import { useEffect, useRef } from 'react'
import { engine } from '../../canvas/engine'
import { useEditor } from '../../store/editorStore'

/** Hosts the Fabric canvas. The canvas keeps its real pixel size; zoom only changes its CSS size, so exports are never affected. */
export function CanvasStage({ onReady }: { onReady: () => void }) {
  const el = useRef<HTMLCanvasElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const { model, fit, zoom, grid, guides } = useEditor()
  const set = useEditor((s) => s.set)

  useEffect(() => { engine.init(el.current!); onReady(); return () => engine.dispose() }, [])

  // fit-to-screen
  useEffect(() => {
    if (!model) return
    const calc = () => {
      if (!box.current) return
      const z = useEditor.getState().fit ? Math.max(0.05, Math.min((box.current.clientWidth - 32) / model.w, (box.current.clientHeight - 32) / model.h, 1.5)) : useEditor.getState().zoom
      if (useEditor.getState().fit) useEditor.setState({ zoom: z })
      engine.setZoom(z)
    }
    calc()
    const ro = new ResizeObserver(calc); ro.observe(box.current!)
    return () => ro.disconnect()
  }, [model?.w, model?.h, fit, zoom])

  // pinch to zoom (touch)
  useEffect(() => {
    const b = box.current!
    let d0 = 0, z0 = 1
    const dist = (e: TouchEvent) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY)
    const start = (e: TouchEvent) => { if (e.touches.length === 2) { d0 = dist(e); z0 = engine.zoom; e.stopPropagation(); e.preventDefault(); engine.canvas?.discardActiveObject() } }
    const move = (e: TouchEvent) => { if (e.touches.length === 2 && d0) { e.stopPropagation(); e.preventDefault(); const z = Math.min(3, Math.max(0.1, (z0 * dist(e)) / d0)); useEditor.setState({ fit: false, zoom: z }) } }
    const end = () => { d0 = 0 }
    b.addEventListener('touchstart', start, { capture: true, passive: false }); b.addEventListener('touchmove', move, { capture: true, passive: false }); b.addEventListener('touchend', end)
    return () => { b.removeEventListener('touchstart', start, true); b.removeEventListener('touchmove', move, true); b.removeEventListener('touchend', end) }
  }, [])

  const w = model ? model.w * zoom : 0, h = model ? model.h * zoom : 0
  const cell = 54 * zoom
  return (
    <div ref={box} className="stage-bg relative h-full w-full overflow-auto thin-scroll">
      <div className="flex min-h-full min-w-full p-4">
        <div className={`relative m-auto shrink-0 ${model?.bg.type === 'transparent' ? 'checker' : ''}`} style={{ width: w || undefined, height: h || undefined }}>
          <canvas ref={el} />
          {model && (grid || guides) && (
            <div className="pointer-events-none absolute inset-0" style={{ width: w, height: h }}>
              {grid && <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(139,107,214,.28) 1px,transparent 1px),linear-gradient(90deg,rgba(139,107,214,.28) 1px,transparent 1px)', backgroundSize: `${cell}px ${cell}px` }} />}
              {guides && <>
                <div className="absolute left-1/2 top-0 h-full w-px bg-pink-400/70" /><div className="absolute left-0 top-1/2 h-px w-full bg-pink-400/70" />
                <div className="absolute rounded-sm border border-dashed border-pink-400/70" style={{ inset: `${w * 0.05}px` }} />
              </>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
