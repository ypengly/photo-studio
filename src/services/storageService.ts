import type { Model } from '../types'
import { photoFromBlob } from './imageService'
import { uid } from '../utils/ids'

// Everything is stored in the browser (IndexedDB). Nothing is uploaded anywhere.
const DB = 'ypengly-photo-studio'
export type ProjectRec = { id: string; name: string; updated: number; thumb: string; model: Model; photoIds: string[] }
type PhotoRec = { id: string; name: string; blob: Blob }

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const rq = indexedDB.open(DB, 1)
    rq.onupgradeneeded = () => {
      const db = rq.result
      db.createObjectStore('projects', { keyPath: 'id' })
      db.createObjectStore('photos', { keyPath: 'id' })
    }
    rq.onsuccess = () => res(rq.result)
    rq.onerror = () => rej(rq.error)
  })
}
async function run<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise((res, rej) => {
    const tx = db.transaction(store, mode)
    const rq = fn(tx.objectStore(store))
    tx.oncomplete = () => { db.close(); res(rq.result) }
    tx.onerror = tx.onabort = () => { db.close(); rej(tx.error) }
  })
}
const AUTO = 'autosave'

export async function putPhotos(list: { id: string; name: string; blob: Blob }[]) {
  for (const p of list) {
    const has = await run('photos', 'readonly', (s) => s.getKey(p.id))
    if (!has) await run('photos', 'readwrite', (s) => s.put({ id: p.id, name: p.name, blob: p.blob } as PhotoRec))
  }
}
export async function saveRecord(rec: ProjectRec) { await run('projects', 'readwrite', (s) => s.put(rec)) }
export const getAutosave = () => run<ProjectRec | undefined>('projects', 'readonly', (s) => s.get(AUTO)).catch(() => undefined)
export const listProjects = async () => ((await run<ProjectRec[]>('projects', 'readonly', (s) => s.getAll())) || []).filter((p) => p.id !== AUTO).sort((a, b) => b.updated - a.updated)
export const deleteProject = (id: string) => run('projects', 'readwrite', (s) => s.delete(id))
export const autosaveId = AUTO

/** Loads the record's photos into the in-memory registry; returns metadata for the UI list. */
export async function hydratePhotos(ids: string[]) {
  const out = []
  for (const id of ids) {
    const rec = await run<PhotoRec | undefined>('photos', 'readonly', (s) => s.get(id))
    if (rec) out.push(await photoFromBlob(rec.blob, rec.name, rec.id))
  }
  return out
}

// ---- project file (.ypproj = JSON with embedded photos) ----
const toDataUrl = (b: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = rej; r.readAsDataURL(b) })
export async function exportProjectFile(name: string, model: Model, photos: { id: string; name: string; blob: Blob }[]) {
  const data = { format: 'ypengly-project', v: 1, name, model, photos: await Promise.all(photos.map(async (p) => ({ id: p.id, name: p.name, data: await toDataUrl(p.blob) }))) }
  return new Blob([JSON.stringify(data)], { type: 'application/json' })
}
export async function importProjectFile(file: File) {
  const data = JSON.parse(await file.text())
  if (data.format !== 'ypengly-project' || !data.model) throw new Error('This is not a YPengly project file.')
  const idMap: Record<string, string> = {}
  const photos = []
  for (const p of data.photos || []) {
    const blob = await (await fetch(p.data)).blob()
    const nid = uid('p'); idMap[p.id] = nid
    photos.push(await photoFromBlob(blob, p.name, nid))
  }
  const model: Model = data.model
  model.items.forEach((it: any) => { if (it.kind === 'slot' && it.photoId) it.photoId = idMap[it.photoId] || null })
  return { name: data.name || 'Imported project', model, photos }
}

import { getPhoto } from './imageService'
export const getPhotoBlobs = (ids: string[]) => ids.map((id) => getPhoto(id)).filter(Boolean).map((p) => ({ id: p!.id, name: p!.name, blob: p!.blob }))
