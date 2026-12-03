import { create } from 'zustand'
import type { Model } from '../types'

export type PhotoMeta = { id: string; name: string; url: string; w: number; h: number }
type Toast = { msg: string; kind: 'ok' | 'err' | 'info' } | null
type S = {
  photos: PhotoMeta[]
  model: Model | null
  selId: string | null
  rev: number
  canUndo: boolean
  canRedo: boolean
  zoom: number
  fit: boolean
  grid: boolean
  guides: boolean
  snap: boolean
  tab: string
  panelOpen: boolean
  modal: null | 'export' | 'projects' | 'crop'
  cropId: string | null
  toast: Toast
  favs: string[]
  projectId: string
  projectName: string
  welcome: boolean
  savedAt: number
  set: (p: Partial<S>) => void
  notify: (msg: string, kind?: 'ok' | 'err' | 'info') => void
  toggleFav: (id: string) => void
}
const loadFavs = (): string[] => { try { return JSON.parse(localStorage.getItem('yp-favs') || '[]') } catch { return [] } }
let tt: any
export const useEditor = create<S>((set, get) => ({
  photos: [], model: null, selId: null, rev: 0, canUndo: false, canRedo: false,
  zoom: 0.5, fit: true, grid: false, guides: false, snap: false, tab: 'templates', panelOpen: true,
  modal: null, cropId: null, toast: null, favs: loadFavs(), projectId: 'p-' + Date.now().toString(36), projectName: 'My design', welcome: false, savedAt: 0,
  set: (p) => set(p),
  notify: (msg, kind = 'info') => { clearTimeout(tt); set({ toast: { msg, kind } }); tt = setTimeout(() => set({ toast: null }), kind === 'err' ? 6000 : 3200) },
  toggleFav: (id) => {
    const f = get().favs.includes(id) ? get().favs.filter((x) => x !== id) : [...get().favs, id]
    try { localStorage.setItem('yp-favs', JSON.stringify(f)) } catch { /* ignore */ }
    set({ favs: f })
  },
}))
