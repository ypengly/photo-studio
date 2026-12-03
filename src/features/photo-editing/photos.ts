import { appConfig } from '../../config/appConfig'
import { engine } from '../../canvas/engine'
import { addFile, getPhoto, removePhoto } from '../../services/imageService'
import { PhotoMeta, useEditor } from '../../store/editorStore'

const meta = (p: { id: string; name: string; url: string; w: number; h: number }): PhotoMeta => ({ id: p.id, name: p.name, url: p.url, w: p.w, h: p.h })
export const photoMeta = meta

export async function addPhotos(files: File[]) {
  const st = useEditor.getState()
  const room = appConfig.maxPhotos - st.photos.length
  if (room <= 0) return st.notify(`You can use up to ${appConfig.maxPhotos} photos. Remove one to add another.`, 'err')
  const take = files.slice(0, room)
  if (files.length > room) st.notify(`Only ${room} more photo${room > 1 ? 's' : ''} fit (max ${appConfig.maxPhotos}). The rest were skipped.`, 'info')
  const added: PhotoMeta[] = [], errors: string[] = []
  st.set({ welcome: false })
  for (const f of take) { try { added.push(meta(await addFile(f))) } catch (e: any) { errors.push(e.message) } }
  if (added.length) {
    useEditor.setState((s) => ({ photos: [...s.photos, ...added] }))
    if (engine.canvas && engine.model) engine.fillEmpty(false)
    if (!errors.length && files.length <= room) useEditor.getState().notify(`${added.length} photo${added.length > 1 ? 's' : ''} added`, 'ok')
  }
  if (errors.length) useEditor.getState().notify(errors[0] + (errors.length > 1 ? ` (+${errors.length - 1} more)` : ''), 'err')
}

export async function replacePhoto(oldId: string, file: File) {
  try {
    const np = meta(await addFile(file))
    useEditor.setState((s) => ({ photos: s.photos.map((p) => (p.id === oldId ? np : p)) }))
    engine.photoReplaced(oldId, np.id)
    removePhoto(oldId)
  } catch (e: any) { useEditor.getState().notify(e.message, 'err') }
}

export function deletePhoto(id: string) {
  useEditor.setState((s) => ({ photos: s.photos.filter((p) => p.id !== id) }))
  engine.photoRemoved(id)
  removePhoto(id)
}
export function movePhoto(id: string, dir: -1 | 1) {
  useEditor.setState((s) => {
    const a = [...s.photos], i = a.findIndex((p) => p.id === id), j = i + dir
    if (j < 0 || j >= a.length) return s
    ;[a[i], a[j]] = [a[j], a[i]]
    return { photos: a }
  })
}
export const photoSrc = getPhoto
