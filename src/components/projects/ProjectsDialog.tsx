import { useEffect, useRef, useState } from 'react'
import { Copy, FilePlus2, FolderDown, FolderUp, RotateCcw, Save, Trash2 } from 'lucide-react'
import { engine } from '../../canvas/engine'
import { useEditor } from '../../store/editorStore'
import { CoffeeButton, Modal } from '../common/Common'
import { deleteProject, exportProjectFile, getPhotoBlobs, hydratePhotos, importProjectFile, listProjects, ProjectRec, putPhotos, saveRecord } from '../../services/storageService'
import { clearPhotos } from '../../services/imageService'
import { photoMeta } from '../../features/photo-editing/photos'
import { buildModel, DEFAULT_TEMPLATE, TEMPLATES } from '../../data/templates'
import { saveBlob } from '../../utils/ids'
import { uid } from '../../utils/ids'

export async function loadRecord(rec: ProjectRec, name = rec.name, id = rec.id) {
  clearPhotos()
  const ph = await hydratePhotos(rec.photoIds)
  useEditor.setState({ photos: ph.map(photoMeta), projectId: id, projectName: name, welcome: false, selId: null })
  await engine.reset(JSON.parse(JSON.stringify(rec.model)))
}

export function ProjectsDialog() {
  const close = () => useEditor.setState({ modal: null })
  const notify = useEditor((s) => s.notify)
  const [list, setList] = useState<ProjectRec[]>([])
  const file = useRef<HTMLInputElement>(null)
  const refresh = () => listProjects().then(setList).catch(() => notify('Your browser blocked local storage, so projects cannot be saved.', 'err'))
  useEffect(() => { refresh() }, [])

  const snapshot = (): ProjectRec => {
    engine.flush()
    const st = useEditor.getState()
    return { id: st.projectId, name: st.projectName || 'My design', updated: Date.now(), thumb: engine.thumb(), model: JSON.parse(JSON.stringify(engine.model)), photoIds: st.photos.map((p) => p.id) }
  }
  const save = async () => { try { const r = snapshot(); await putPhotos(getPhotoBlobs(r.photoIds)); await saveRecord(r); notify('Saved in this browser', 'ok'); refresh() } catch { notify('Could not save (storage may be full).', 'err') } }
  const open = async (r: ProjectRec) => { await loadRecord(r); close(); notify(`Opened “${r.name}”`, 'ok') }
  const dup = async (r: ProjectRec) => { await saveRecord({ ...r, id: uid('proj'), name: r.name + ' copy', updated: Date.now() }); refresh() }
  const del = async (r: ProjectRec) => { if (confirm(`Delete “${r.name}”? This cannot be undone.`)) { await deleteProject(r.id); refresh() } }
  const fresh = async () => {
    if (!confirm('Start a new project? Your current design stays in Saved projects only if you saved it.')) return
    clearPhotos(); useEditor.setState({ photos: [], projectId: uid('proj'), projectName: 'My design', welcome: true })
    await engine.reset(buildModel(DEFAULT_TEMPLATE)); close()
  }
  const resetCur = async () => { if (confirm('Reset this design back to its template? You can undo it afterwards.')) { await engine.applyTemplate(TEMPLATES.find((t) => t.id === engine.model.templateId) || DEFAULT_TEMPLATE); close() } }
  const exportFile = async () => { try { const r = snapshot(); saveBlob(await exportProjectFile(r.name, r.model, getPhotoBlobs(r.photoIds)), `${r.name.replace(/\W+/g, '-').toLowerCase()}.ypproj`) } catch { notify('Could not create the project file.', 'err') } }
  const importFile = async (f?: File) => {
    if (!f) return
    try { const p = await importProjectFile(f); clearPhotos(); const ph = p.photos; useEditor.setState({ photos: ph.map(photoMeta), projectName: p.name, projectId: uid('proj'), welcome: false }); await engine.reset(p.model); close(); notify('Project imported', 'ok') } catch (e: any) { notify(e.message || 'That file could not be imported.', 'err') }
  }
  return (
    <Modal title="Projects" onClose={close} wide>
      <p className="mb-3 rounded-2xl bg-lavender/50 p-3 text-xs text-ink/80">Projects are saved locally in this browser (IndexedDB) — nothing is uploaded. Your current design also auto-saves, so a refresh won’t lose it. Clearing site data deletes them, so use <b>Export project file</b> for a backup.</p>
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <button className="btn-primary" onClick={save}><Save size={16} />Save project</button>
        <button className="btn-soft" onClick={fresh}><FilePlus2 size={16} />New project</button>
        <button className="btn-soft" onClick={resetCur}><RotateCcw size={16} />Reset design</button>
        <button className="btn-soft" onClick={exportFile}><FolderDown size={16} />Export file</button>
        <button className="btn-soft" onClick={() => file.current?.click()}><FolderUp size={16} />Import file</button>
        <input ref={file} hidden type="file" accept=".ypproj,application/json" onChange={(e) => { importFile(e.target.files?.[0]); e.target.value = '' }} />
      </div>
      <h3 className="section-title">Saved projects</h3>
      {list.length === 0 ? <div className="rounded-2xl bg-white/70 p-6 text-center text-sm text-mute">No saved projects yet. Press “Save project” to keep this design.</div> :
        <div className="grid gap-2 sm:grid-cols-2">{list.map((r) => (
          <div key={r.id} className="flex items-center gap-3 rounded-2xl bg-white p-2 shadow-sm">
            <img src={r.thumb} alt="" className="h-16 w-16 rounded-xl bg-lavender/50 object-cover" />
            <div className="min-w-0 flex-1"><div className="truncate text-sm font-bold">{r.name}</div><div className="text-xs text-mute">{new Date(r.updated).toLocaleString()}</div>
              <div className="mt-1 flex gap-1"><button className="chip" onClick={() => open(r)}>Open</button><button className="icon-btn h-7 w-7" onClick={() => dup(r)} aria-label="Duplicate"><Copy size={14} /></button><button className="icon-btn h-7 w-7 text-red-500" onClick={() => del(r)} aria-label="Delete"><Trash2 size={14} /></button></div></div>
          </div>))}</div>}
      <div className="mt-5 text-center"><CoffeeButton compact /></div>
    </Modal>
  )
}
