import type { Adj } from '../types'

export const DEFAULT_ADJ: Adj = { brightness: 0, contrast: 0, saturation: 0, exposure: 0, temperature: 0, tint: 0, sharpness: 0, blur: 0, highlights: 0, shadows: 0, vignette: 0 }

export const ADJUSTMENTS: { key: keyof Adj; label: string; min: number; max: number }[] = [
  { key: 'brightness', label: 'Brightness', min: -100, max: 100 },
  { key: 'contrast', label: 'Contrast', min: -100, max: 100 },
  { key: 'saturation', label: 'Saturation', min: -100, max: 100 },
  { key: 'exposure', label: 'Exposure', min: -100, max: 100 },
  { key: 'temperature', label: 'Temperature', min: -100, max: 100 },
  { key: 'tint', label: 'Tint', min: -100, max: 100 },
  { key: 'highlights', label: 'Highlights', min: -100, max: 100 },
  { key: 'shadows', label: 'Shadows', min: -100, max: 100 },
  { key: 'sharpness', label: 'Sharpness', min: 0, max: 100 },
  { key: 'blur', label: 'Blur', min: 0, max: 100 },
  { key: 'vignette', label: 'Vignette', min: 0, max: 100 },
]

export type Fx = { gray?: number; sepia?: number; fade?: number; overlay?: [number, number, number, number] }
export type FilterDef = { id: string; name: string; adj?: Partial<Adj>; fx?: Fx }

export const FILTERS: FilterDef[] = [
  { id: 'original', name: 'Original' },
  { id: 'soft', name: 'Soft', adj: { contrast: -12, brightness: 6, saturation: -8 }, fx: { fade: 0.15 } },
  { id: 'vintage', name: 'Vintage', adj: { temperature: 18, contrast: -8, saturation: -18, vignette: 30 }, fx: { fade: 0.3, sepia: 0.25 } },
  { id: 'retro', name: 'Retro', adj: { temperature: 12, contrast: 14, saturation: 18, tint: 6, vignette: 20 }, fx: { fade: 0.2 } },
  { id: 'film', name: 'Film', adj: { contrast: 12, saturation: -8, temperature: 6, vignette: 18 }, fx: { fade: 0.18 } },
  { id: 'warm', name: 'Warm', adj: { temperature: 28, saturation: 8, brightness: 4 } },
  { id: 'cool', name: 'Cool', adj: { temperature: -28, saturation: 4 } },
  { id: 'dreamy', name: 'Dreamy', adj: { brightness: 10, contrast: -14, saturation: 12, highlights: 20, blur: 6 }, fx: { fade: 0.1, overlay: [255, 214, 236, 0.12] } },
  { id: 'pastel', name: 'Pastel', adj: { brightness: 12, contrast: -18, saturation: -6 }, fx: { fade: 0.25, overlay: [255, 230, 240, 0.12] } },
  { id: 'pink', name: 'Pink', adj: { tint: 22, brightness: 6, saturation: 8 }, fx: { overlay: [255, 160, 200, 0.18] } },
  { id: 'moody', name: 'Moody', adj: { contrast: 18, brightness: -14, saturation: -18, temperature: -8, vignette: 35, shadows: -20 } },
  { id: 'bw', name: 'Black & White', adj: { contrast: 10 }, fx: { gray: 1 } },
  { id: 'sepia', name: 'Sepia', fx: { sepia: 1 } },
  { id: 'cinematic', name: 'Cinematic', adj: { contrast: 20, temperature: -10, saturation: -6, vignette: 28, tint: -6 }, fx: { overlay: [0, 60, 90, 0.08] } },
  { id: 'faded', name: 'Faded', adj: { contrast: -18, saturation: -14 }, fx: { fade: 0.4 } },
  { id: 'bright', name: 'Bright', adj: { brightness: 14, exposure: 8, saturation: 8 } },
  { id: 'classic', name: 'Classic', adj: { contrast: 10, saturation: -10, temperature: 5 }, fx: { fade: 0.12 } },
  { id: 'aesthetic', name: 'Aesthetic', adj: { brightness: 6, contrast: -8, saturation: -12, temperature: 10, tint: 8 }, fx: { fade: 0.22, overlay: [255, 214, 190, 0.1] } },
  { id: 'summer', name: 'Summer', adj: { temperature: 22, saturation: 22, brightness: 8, highlights: 10 } },
  { id: 'night', name: 'Night', adj: { brightness: -18, contrast: 14, temperature: -24, saturation: -4, vignette: 30 }, fx: { overlay: [20, 30, 80, 0.12] } },
]
