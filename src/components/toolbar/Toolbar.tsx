import type { RefObject } from 'react'
import { Link } from 'react-router-dom'
import { Coffee, FolderOpen, Download, Grid3x3, Maximize, Minimize, Redo2, Ruler, Magnet, ScanLine, Undo2, ZoomIn, ZoomOut, Home } from 'lucide-react'
import { engine } from '../../canvas/engine'
import { useEditor } from '../../store/editorStore'
import { appConfig } from '../../config/appConfig'

export function Toolbar({ root }: { root: RefObject<HTMLElement> }) {
  const { canUndo, canRedo, zoom, grid, guides, snap, projectName, savedAt } = useEditor()
  const set = useEditor((s) => s.set)
  const z = (f: number) => set({ fit: false, zoom: Math.min(4, Math.max(0.05, zoom * f)) })
  const full = () => { if (document.fullscreenElement) document.exitFullscreen(); else root.current?.requestFullscreen?.().catch(() => useEditor.getState().notify('Full-screen is not available in this browser.', 'info')) }
  const toggleSnap = () => { engine.snap = !snap; set({ snap: !snap }) }
  return (
    <div className="flex items-center gap-1 border-b border-white/70 bg-cream/90 px-2 py-1.5 backdrop-blur">
      <Link to="/" className="icon-btn" aria-label="Home"><Home size={18} /></Link>
      <input className="field hidden w-40 py-1.5 sm:block" value={projectName} onChange={(e) => set({ projectName: e.target.value })} aria-label="Project name" />
      <div className="hide-scroll mx-1 flex flex-1 items-center gap-0.5 overflow-x-auto">
        <button className="icon-btn" disabled={!canUndo} onClick={() => engine.undo()} aria-label="Undo" title="Undo (Ctrl+Z)"><Undo2 size={18} /></button>
        <button className="icon-btn" disabled={!canRedo} onClick={() => engine.redo()} aria-label="Redo" title="Redo (Ctrl+Y)"><Redo2 size={18} /></button>
        <span className="mx-1 h-5 w-px bg-lavender" />
        <button className="icon-btn" onClick={() => z(1 / 1.2)} aria-label="Zoom out"><ZoomOut size={18} /></button>
        <button className="btn-ghost px-2 py-1 text-xs tabular-nums" onClick={() => set({ fit: true })} title="Fit to screen">{Math.round(zoom * 100)}%</button>
        <button className="icon-btn" onClick={() => z(1.2)} aria-label="Zoom in"><ZoomIn size={18} /></button>
        <button className="icon-btn" onClick={() => set({ fit: true })} aria-label="Fit and centre" title="Fit & centre"><Maximize size={18} /></button>
        <span className="mx-1 h-5 w-px bg-lavender" />
        <button className={`icon-btn ${grid ? 'on' : ''}`} onClick={() => set({ grid: !grid })} aria-pressed={grid} aria-label="Grid" title="Show grid"><Grid3x3 size={18} /></button>
        <button className={`icon-btn ${guides ? 'on' : ''}`} onClick={() => set({ guides: !guides })} aria-pressed={guides} aria-label="Guides" title="Show guides"><Ruler size={18} /></button>
        <button className={`icon-btn ${snap ? 'on' : ''}`} onClick={toggleSnap} aria-pressed={snap} aria-label="Snap to grid" title="Snap to grid"><Magnet size={18} /></button>
        <button className="icon-btn hidden sm:inline-flex" onClick={full} aria-label="Full screen" title="Full screen"><Minimize size={18} className="hidden" /><ScanLine size={18} /></button>
      </div>
      {savedAt > 0 && <span className="hidden text-[11px] text-mute xl:block" title="Saved in this browser">Saved locally</span>}
      <a href={appConfig.telegramUrl} target="_blank" rel="noopener noreferrer" className="icon-btn hidden md:inline-flex" aria-label="Buy me a coffee" title="Buy me a coffee ☕"><Coffee size={18} /></a>
      <button className="btn-soft px-3" onClick={() => set({ modal: 'projects' })}><FolderOpen size={16} /><span className="hidden sm:inline">Projects</span></button>
      <button className="btn-primary px-3" onClick={() => { engine.flush(); set({ modal: 'export' }) }}><Download size={16} /><span className="hidden sm:inline">Export</span></button>
    </div>
  )
}
