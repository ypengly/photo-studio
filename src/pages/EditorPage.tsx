import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { engine } from '../canvas/engine'
import { useEditor } from '../store/editorStore'
import { CanvasStage } from '../components/canvas/CanvasStage'
import { Toolbar } from '../components/toolbar/Toolbar'
import { LeftPanel } from '../components/panels/LeftPanel'
import { PropertiesPanel } from '../components/panels/PropertiesPanel'
import { CropDialog } from '../components/export/CropDialog'
import { ExportDialog } from '../components/export/ExportDialog'
import { loadRecord, ProjectsDialog } from '../components/projects/ProjectsDialog'
import { UploadZone } from '../components/upload/UploadZone'
import { DEFAULT_TEMPLATE, TEMPLATES } from '../data/templates'
import { getAutosave } from '../services/storageService'

export default function EditorPage() {
  const [params] = useSearchParams()
  const root = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const { modal, welcome, photos, selId } = useEditor()
  const set = useEditor((s) => s.set)

  useEffect(() => { document.body.classList.add('studio'); return () => document.body.classList.remove('studio') }, [])

  // boot: template from URL → in-memory design → last autosave → default template
  useEffect(() => {
    if (!ready) return
    engine.onDbl = (id) => set({ modal: 'crop', cropId: id })
    ;(async () => {
      const tpl = TEMPLATES.find((t) => t.id === params.get('t'))
      if (tpl) await engine.applyTemplate(tpl, true)
      else if (engine.model) await engine.load(engine.model)
      else {
        const auto = await getAutosave()
        if (auto) { await loadRecord(auto, auto.name, useEditor.getState().projectId); useEditor.getState().notify('Welcome back! Your last design was restored from this browser.', 'ok') }
        else await engine.applyTemplate(DEFAULT_TEMPLATE, true)
      }
      if (!useEditor.getState().photos.length && !engine.slots().some((s) => s.photoId)) set({ welcome: true })
      else engine.fillEmpty(false)
    })()
  }, [ready])

  // phones/tablets: jump to the Edit tab when something is selected
  useEffect(() => { if (selId && window.innerWidth < 1024) set({ tab: 'edit', panelOpen: true }) }, [selId])

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest?.('input,textarea,select,[contenteditable="true"]')) return
      if ((engine.canvas?.getActiveObject() as any)?.isEditing) return
      if (useEditor.getState().modal) return
      const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey, id = engine.selId()
      if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? engine.redo() : engine.undo() }
      else if (mod && k === 'y') { e.preventDefault(); engine.redo() }
      else if (mod && k === 'd') { e.preventDefault(); if (id) engine.duplicate(id) }
      else if ((k === 'delete' || k === 'backspace') && id) { e.preventDefault(); engine.remove(id) }
      else if (k === 'escape') engine.select(null)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  // warn before closing with edits still being saved
  useEffect(() => {
    const h = () => { engine.flush(); engine.saveAuto().catch(() => {}) }
    window.addEventListener('pagehide', h)
    return () => window.removeEventListener('pagehide', h)
  }, [])

  return (
    <div ref={root} className="flex h-[100dvh] flex-col bg-cream">
      <Toolbar root={root} />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <LeftPanel />
        <main className="relative order-1 min-h-0 flex-1 lg:order-2">
          <CanvasStage onReady={() => setReady(true)} />
          {welcome && photos.length === 0 && (
            <div className="absolute inset-0 z-10 grid place-items-center bg-cream/90 p-4 backdrop-blur-sm">
              <div className="w-full max-w-md text-center">
                <h1 className="mb-1 font-display text-2xl font-semibold">Add your photos</h1>
                <p className="mb-4 text-sm text-mute">They’ll fill the template automatically. Nothing is uploaded — it all stays in your browser.</p>
                <UploadZone big />
                <button className="btn-ghost mt-3" onClick={() => set({ welcome: false })}>Continue without photos</button>
              </div>
            </div>
          )}
        </main>
        <aside className="order-3 hidden w-[320px] shrink-0 border-l border-white/70 bg-cream/95 lg:block"><PropertiesPanel /></aside>
      </div>
      {modal === 'export' && <ExportDialog />}
      {modal === 'projects' && <ProjectsDialog />}
      {modal === 'crop' && <CropDialog />}
    </div>
  )
}
