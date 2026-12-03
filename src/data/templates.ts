import type { Bg, Frame, Item, LayoutState, Model, SlotItem, StickerItem, TextItem } from '../types'
import { DEFAULT_ADJ } from './filters'
import { computeSlots, LAYOUTS } from './layouts'
import { stickerSvg } from './stickers'
import { uid } from '../utils/ids'

export const CANVAS_FORMATS: Record<string, { label: string; w: number; h: number }> = {
  sq: { label: 'Square 1080 × 1080', w: 1080, h: 1080 },
  pt: { label: 'Portrait 1080 × 1350', w: 1080, h: 1350 },
  ls: { label: 'Landscape 1920 × 1080', w: 1920, h: 1080 },
  pc: { label: 'Postcard 1500 × 1000', w: 1500, h: 1000 },
  st: { label: 'Story 1080 × 1920', w: 1080, h: 1920 },
  a4p: { label: 'A4 portrait (1240 × 1754)', w: 1240, h: 1754 },
  a4l: { label: 'A4 landscape (1754 × 1240)', w: 1754, h: 1240 },
}

const F: Record<string, Frame> = {
  clean: { type: 'plain', border: 0, color: '#fff', radius: 14, shadow: 10 },
  sharp: { type: 'plain', border: 0, color: '#fff', radius: 0, shadow: 0 },
  thin: { type: 'plain', border: 6, color: '#fff', radius: 0, shadow: 6 },
  white: { type: 'plain', border: 14, color: '#fff', radius: 6, shadow: 12 },
  fat: { type: 'plain', border: 22, color: '#fff', radius: 4, shadow: 14 },
  pinkB: { type: 'plain', border: 12, color: '#ffc4dc', radius: 24, shadow: 10 },
  roundW: { type: 'round', border: 8, color: '#fff', radius: 44, shadow: 10 },
  circle: { type: 'circle', border: 10, color: '#fff', radius: 0, shadow: 12 },
  polaroid: { type: 'polaroid', border: 0, color: '#fff', radius: 4, shadow: 14 },
  film: { type: 'film', border: 0, color: '#17151a', radius: 4, shadow: 8 },
  stamp: { type: 'stamp', border: 8, color: '#fff', radius: 0, shadow: 10 },
  hard: { type: 'plain', border: 12, color: '#fff', radius: 0, shadow: 0 },
}
type Tx = [string, number, number, number, string, string, number?]
type Dc = [string, string, number, number, number, number?, number?]
export type Template = {
  id: string; name: string; cat: string; style: string; n: number; layout: string; gap: number; canvas: string
  r: [number, number, number, number]; bg: Bg; frame: Frame; texts: Tx[]; decor: Dc[]; filter?: string; pal: string[]
  photoRange: [number, number]; colors: string[]
}
const g2 = (c1: string, c2: string, angle = 90): Bg => ({ type: 'gradient', c1, c2, angle })
const sol = (c1: string): Bg => ({ type: 'solid', c1, c2: c1, angle: 0 })
const tex = (kind: string, c1: string, c2 = '#00000022'): Bg => ({ type: 'texture', kind, c1, c2, angle: 0 })
const P = {
  pink: ['#ffb3d1', '#ffd9e8', '#fff0f6', '#ff8fba'], lav: ['#d9c8ff', '#eadfff', '#c4d4ff', '#f5d9ff'], warm: ['#f6d9b0', '#e8c49a', '#f3e6c8', '#d9a87a'],
  mono: ['#d6d6dc', '#bdbdc6', '#e8e8ec', '#a8a8b4'], sky: ['#bfe3ff', '#ffe9a8', '#c8f0dc', '#ffd2c0'], dark: ['#5a5568', '#7a7490', '#4a4458', '#9a94b0'],
}
const top: Template['r'] = [0.07, 0.17, 0.86, 0.76], bot: Template['r'] = [0.07, 0.06, 0.86, 0.76], full: Template['r'] = [0.07, 0.07, 0.86, 0.86]
const T = (id: string, name: string, cat: string, style: string, o: Omit<Partial<Template>, 'frame' | 'pal'> & { n: number; layout: string; bg: Bg; frame: string; texts?: Tx[]; decor?: Dc[]; pal?: string[] }): Template => {
  const { frame, pal, ...rest } = o
  const def = LAYOUTS[o.layout]
  const bgc = [o.bg.c1, o.bg.type === 'gradient' ? o.bg.c2 : '#ffffff', o.texts?.[0]?.[5] || '#3b3250']
  return { id, name, cat, style, gap: 22, canvas: 'pt', r: top, texts: [], decor: [], photoRange: [def.min, def.max], colors: bgc, pal: pal || P.pink, frame: F[frame], ...rest } as Template
}
const A = 'Cute & Kawaii', B = 'Scrapbook & Journal', C = 'Minimal & Modern', D = 'Romantic & Friendship', E = 'Travel & Lifestyle', S = 'Special & Creative'
export const CATEGORIES = [A, B, C, D, E, S]

export const TEMPLATES: Template[] = [
  // A — Cute & Kawaii
  T('cute-pink-memories', 'Cute Pink Memories', A, 'Cute', { n: 4, layout: 'grid', bg: g2('#ffe3ee', '#ffc9e0'), frame: 'pinkB', texts: [['Cute Pink Memories', 50, 9, 0.075, 'Pacifico', '#d6457f']], decor: [['heart', 'pink', 9, 7, 0.1, -15], ['heart', 'red', 91, 9, 0.07, 12], ['sparkle', 'yellow', 90, 95, 0.09], ['bow', 'pink', 8, 94, 0.12, -10]] }),
  T('bunny-photo-card', 'Bunny Photo Card', A, 'Cute', { n: 3, layout: 'stack', bg: g2('#fff4e0', '#ffe9f2'), frame: 'white', texts: [['Bunny Days', 50, 9, 0.09, 'Fredoka', '#e0508c']], decor: [['cloud', 'white', 18, 12, 0.22, 0, 1], ['bunny', 'white', 84, 92, 0.22, 8], ['heart', 'pink', 12, 90, 0.09, -12], ['star', 'yellow', 90, 14, 0.07, 15]] }),
  T('pastel-heart-collage', 'Pastel Heart Collage', A, 'Cute', { n: 7, layout: 'heart', bg: g2('#efe6ff', '#ffe6f4'), frame: 'roundW', r: bot, texts: [['Pastel Hearts', 50, 91, 0.075, 'Quicksand', '#8b6bd6']], decor: [['heart', 'lav', 10, 8, 0.09, -10], ['heart', 'pink', 90, 8, 0.09, 10], ['sparkle', 'blue', 50, 4, 0.06]] }),
  T('cute-sticker-diary', 'Cute Sticker Diary', A, 'Cute', { n: 5, layout: 'mosaic', bg: sol('#fff9ec'), frame: 'white', texts: [['Sticker Diary', 50, 9, 0.08, 'Patrick Hand', '#e8875a']], decor: [['tape', 'pink', 20, 17, 0.2, -12], ['tape', 'blue', 80, 17, 0.2, 10], ['cat', 'peach', 88, 93, 0.17, 6], ['star', 'yellow', 10, 93, 0.09, -14], ['flower', 'pink', 55, 95, 0.08]] }),
  T('kawaii-polaroid-wall', 'Kawaii Polaroid Wall', A, 'Cute', { n: 6, layout: 'polaroid', bg: sol('#ffe9f3'), frame: 'polaroid', texts: [['Kawaii Wall', 50, 9, 0.085, 'Fredoka', '#d6457f']], decor: [['tape', 'yellow', 30, 20, 0.16, -8], ['tape', 'mint', 72, 52, 0.16, 12], ['sparkle', 'pink', 92, 12, 0.09], ['heart', 'red', 8, 94, 0.08, -10]] }),
  T('pink-ribbon-photo-frame', 'Pink Ribbon Photo Frame', A, 'Cute', { n: 1, layout: 'split', bg: sol('#ffd9e8'), frame: 'pinkB', r: [0.1, 0.12, 0.8, 0.72], texts: [['Pink Ribbon', 50, 91, 0.1, 'Great Vibes', '#c2417a']], decor: [['bow', 'pink', 50, 11, 0.24], ['bow', 'red', 12, 84, 0.12, -20], ['bow', 'red', 88, 84, 0.12, 20]] }),
  T('cute-cat-memories', 'Cute Cat Memories', A, 'Cute', { n: 4, layout: 'feature', bg: sol('#fff1d6'), frame: 'white', texts: [['Cat Memories', 50, 9, 0.085, 'Fredoka', '#e8875a']], decor: [['cat', 'white', 12, 8, 0.15, -8], ['cat', 'peach', 90, 94, 0.18, 8], ['heart', 'pink', 12, 94, 0.07]] }),
  T('soft-pastel-grid', 'Soft Pastel Grid', A, 'Cute', { n: 9, layout: 'grid', gap: 16, bg: g2('#dfe8ff', '#ffe6f4', 120), frame: 'roundW', texts: [['soft pastel', 50, 9, 0.07, 'Quicksand', '#6a58a8']], decor: [['sparkle', 'lav', 90, 8, 0.07], ['cloud', 'white', 12, 94, 0.15]] }),
  T('sweet-dream-collage', 'Sweet Dream Collage', A, 'Cute', { n: 5, layout: 'scatter', bg: g2('#dfe8ff', '#f5e1ff'), frame: 'white', texts: [['Sweet Dream', 50, 9, 0.085, 'Pacifico', '#6a58a8']], decor: [['cloud', 'white', 14, 90, 0.26, 0, 1], ['cloud', 'white', 88, 20, 0.2, 0, 1], ['star', 'yellow', 90, 8, 0.07, 12], ['sparkle', 'white', 8, 12, 0.08]] }),
  T('cute-friendship-card', 'Cute Friendship Card', A, 'Cute', { n: 5, layout: 'ring', bg: sol('#ffe6ef'), frame: 'circle', texts: [['Best Buddies', 50, 9, 0.085, 'Fredoka', '#d6457f']], decor: [['heart', 'red', 50, 56, 0.22, 0], ['star', 'yellow', 10, 92, 0.08, -10], ['bow', 'pink', 90, 92, 0.1, 12]] }),
  // B — Scrapbook & Journal
  T('vintage-scrapbook', 'Vintage Scrapbook', B, 'Vintage', { n: 5, layout: 'scatter', bg: tex('paper', '#efe2c8'), frame: 'white', pal: P.warm, texts: [['Vintage Scrapbook', 50, 9, 0.07, 'Special Elite', '#6b4a2f']], decor: [['tape', 'kraft', 22, 20, 0.16, -14], ['clip', 'black', 84, 30, 0.1, 20], ['leaf', 'kraft', 90, 94, 0.12, 20]] }),
  T('travel-journal', 'Travel Journal', B, 'Vintage', { n: 4, layout: 'mosaic', bg: tex('kraft', '#d9bf96'), frame: 'white', pal: P.warm, texts: [['Travel Journal', 50, 9, 0.095, 'Caveat', '#5b3a22']], decor: [['plane', 'white', 86, 9, 0.12, 15], ['tape', 'yellow', 16, 22, 0.16, -10], ['palm', 'mint', 10, 93, 0.14], ['arrow', 'black', 60, 94, 0.13]] }),
  T('memory-diary', 'Memory Diary', B, 'Scrapbook', { n: 3, layout: 'feature', bg: tex('lines', '#fffdf5'), frame: 'white', texts: [['Memory Diary', 50, 9, 0.085, 'Shadows Into Light', '#4a5a9a'], ['Dear diary, today was perfect…', 50, 94, 0.045, 'Caveat', '#6b6b8a']], decor: [['clip', 'red', 12, 17, 0.1, -20], ['tape', 'pink', 84, 17, 0.15, 12]] }),
  T('paper-texture-scrapbook', 'Paper Texture Scrapbook', B, 'Scrapbook', { n: 3, layout: 'stack', bg: tex('paper', '#f3e9d6'), frame: 'fat', pal: P.warm, texts: [['Little Moments', 50, 9, 0.085, 'Dancing Script', '#7a5236']], decor: [['tape', 'pink', 30, 24, 0.17, -20], ['tape', 'blue', 70, 62, 0.17, 18], ['flower', 'peach', 90, 93, 0.1]] }),
  T('handwritten-memories', 'Handwritten Memories', B, 'Scrapbook', { n: 4, layout: 'grid', bg: tex('lines', '#fff8ec'), frame: 'white', texts: [['Handwritten Memories', 50, 8, 0.085, 'Caveat', '#3f5fa8'], ['written with love', 50, 94, 0.05, 'Shadows Into Light', '#8a809c']], decor: [['squiggle', 'blue', 50, 13, 0.3], ['heart', 'red', 90, 94, 0.07, 12]] }),
  T('vintage-polaroid-album', 'Vintage Polaroid Album', B, 'Vintage', { n: 6, layout: 'polaroid', bg: tex('paper', '#e9dcc3'), frame: 'polaroid', pal: P.warm, filter: 'vintage', texts: [['Our Album', 50, 9, 0.085, 'Special Elite', '#5b3a22']], decor: [['tape', 'kraft', 28, 21, 0.14, -10], ['tape', 'kraft', 74, 50, 0.14, 12]] }),
  T('washi-tape-collage', 'Washi Tape Collage', B, 'Scrapbook', { n: 6, layout: 'mosaic', gap: 26, bg: sol('#fdf6ec'), frame: 'white', texts: [['washi days', 50, 8, 0.08, 'Patrick Hand', '#c2417a']], decor: [['tape', 'pink', 18, 20, 0.17, -20], ['tape', 'mint', 80, 21, 0.17, 18], ['tape', 'yellow', 50, 55, 0.15, -6], ['tape', 'lav', 20, 90, 0.17, 14], ['tape', 'blue', 82, 90, 0.17, -14]] }),
  T('notebook-memories', 'Notebook Memories', B, 'Scrapbook', { n: 3, layout: 'feature', bg: tex('grid', '#fffef9'), frame: 'white', texts: [['Notebook Memories', 50, 9, 0.08, 'Patrick Hand', '#3f5fa8']], decor: [['clip', 'blue', 88, 14, 0.1, 15], ['swirl', 'pink', 12, 94, 0.1], ['star', 'yellow', 90, 94, 0.08, 10]] }),
  T('newspaper-scrapbook', 'Newspaper Scrapbook', B, 'Vintage', { n: 4, layout: 'magazine', canvas: 'a4p', gap: 18, bg: tex('paper', '#e8e2d2'), frame: 'thin', pal: P.mono, filter: 'sepia', texts: [['THE DAILY MEMORY', 50, 7, 0.085, 'Abril Fatface', '#1e1b22'], ['Special Edition · Vol. 1 · Free to read', 50, 12, 0.025, 'Special Elite', '#4a4352']], r: [0.07, 0.17, 0.86, 0.76] }),
  T('minimal-journal', 'Minimal Journal', B, 'Minimal', { n: 2, layout: 'split', bg: sol('#faf7f2'), frame: 'thin', texts: [['journal', 50, 8, 0.06, 'Lora', '#4a4352'], ['a quiet page of the week', 50, 94, 0.035, 'Lora', '#8a809c']], r: [0.12, 0.15, 0.76, 0.74] }),
  // C — Minimal & Modern
  T('minimal-white-collage', 'Minimal White Collage', C, 'Minimal', { n: 5, layout: 'mosaic', gap: 14, bg: sol('#ffffff'), frame: 'sharp', pal: P.mono, texts: [['memories', 50, 94, 0.045, 'Poppins', '#4a4352']], r: bot }),
  T('clean-2x2-grid', 'Clean 2×2 Grid', C, 'Minimal', { n: 4, layout: 'grid', gap: 18, canvas: 'sq', bg: sol('#f7f7f9'), frame: 'clean', pal: P.mono, texts: [], r: [0.06, 0.06, 0.88, 0.88] }),
  T('modern-photo-story', 'Modern Photo Story', C, 'Minimal', { n: 3, layout: 'feature', canvas: 'st', gap: 18, bg: sol('#f2efe9'), frame: 'clean', texts: [['The Story', 50, 8, 0.1, 'Playfair Display', '#2b2630'], ['three frames, one day', 50, 94, 0.04, 'Poppins', '#8a809c']], r: [0.07, 0.15, 0.86, 0.75] }),
  T('elegant-black-white', 'Elegant Black & White', C, 'Minimal', { n: 3, layout: 'magazine', bg: sol('#141318'), frame: 'hard', pal: P.dark, filter: 'bw', texts: [['Black & White', 50, 9, 0.085, 'Playfair Display', '#f4f0ff'], ['timeless', 50, 94, 0.04, 'Lora', '#a8a0c0']] }),
  T('minimal-border-layout', 'Minimal Border Layout', C, 'Minimal', { n: 1, layout: 'split', bg: sol('#fdfdfd'), frame: 'sharp', pal: P.mono, r: [0.1, 0.08, 0.8, 0.76], texts: [['SUMMER 2026', 50, 92, 0.05, 'Poppins', '#2b2630'], ['a place worth remembering', 50, 96, 0.03, 'Lora', '#8a809c']] }),
  T('gallery-grid', 'Gallery Grid', C, 'Minimal', { n: 8, layout: 'grid', gap: 12, bg: sol('#eeeeee'), frame: 'sharp', pal: P.mono, texts: [['GALLERY', 50, 8, 0.06, 'Bebas Neue', '#2b2630']] }),
  T('simple-memory-card', 'Simple Memory Card', C, 'Minimal', { n: 1, layout: 'split', bg: sol('#fff8f0'), frame: 'fat', r: [0.1, 0.08, 0.8, 0.7], texts: [['A simple memory', 50, 87, 0.065, 'Lora', '#4a4352'], ['today, forever', 50, 93, 0.04, 'Dancing Script', '#c2417a']] }),
  T('modern-magazine-layout', 'Modern Magazine Layout', C, 'Minimal', { n: 4, layout: 'magazine', gap: 14, bg: sol('#ffffff'), frame: 'sharp', pal: P.sky, texts: [['THE MEMORIES ISSUE', 50, 7, 0.075, 'Bebas Neue', '#2b2630'], ['Photos · Moments · People', 50, 12, 0.03, 'Poppins', '#8a809c']] }),
  T('clean-photo-stack', 'Clean Photo Stack', C, 'Minimal', { n: 4, layout: 'stack', bg: sol('#f1f3f8'), frame: 'white', pal: P.sky, texts: [['stack', 50, 9, 0.07, 'Quicksand', '#5a5a7a']] }),
  T('elegant-postcard', 'Elegant Postcard', C, 'Minimal', { n: 2, layout: 'feature', canvas: 'pc', gap: 20, bg: sol('#fbf6ee'), frame: 'white', r: [0.05, 0.08, 0.9, 0.84], texts: [['Greetings', 79, 18, 0.07, 'Great Vibes', '#7a5236']], decor: [['star', 'yellow', 96, 6, 0.04]] }),
  // D — Romantic & Friendship
  T('love-memories', 'Love Memories', D, 'Romantic', { n: 8, layout: 'heart', bg: g2('#ffd9e4', '#ff9fb8'), frame: 'roundW', r: bot, texts: [['Love Memories', 50, 92, 0.09, 'Great Vibes', '#fff']], decor: [['heart', 'white', 10, 8, 0.1, -10], ['heart', 'red', 90, 8, 0.1, 10]] }),
  T('pink-love-letter', 'Pink Love Letter', D, 'Romantic', { n: 1, layout: 'split', bg: sol('#ffe9ef'), frame: 'fat', r: [0.12, 0.16, 0.76, 0.6], texts: [['My dearest,', 50, 8, 0.075, 'Dancing Script', '#c2417a'], ['every day with you is my favourite', 50, 84, 0.045, 'Dancing Script', '#8a4a6a']], decor: [['envelope', 'pink', 50, 93, 0.2], ['heart', 'red', 88, 12, 0.08, 15]] }),
  T('heart-shaped-collage', 'Heart-Shaped Collage', D, 'Romantic', { n: 10, layout: 'heart', bg: sol('#ffeef2'), frame: 'white', r: [0.05, 0.12, 0.9, 0.8], texts: [['Heart Collage', 50, 7, 0.08, 'Pacifico', '#d6457f']] }),
  T('anniversary-memories', 'Anniversary Memories', D, 'Romantic', { n: 4, layout: 'magazine', canvas: 'a4p', bg: g2('#fff7e8', '#f9e3c0'), frame: 'white', pal: P.warm, texts: [['Happy Anniversary', 50, 8, 0.075, 'Playfair Display', '#8a5a2a']], decor: [['heart', 'red', 12, 94, 0.06], ['heart', 'red', 88, 94, 0.06]] }),
  T('best-friend-card', 'Best Friend Card', D, 'Friendship', { n: 3, layout: 'diagonal', bg: g2('#e6f0ff', '#ffe6f2'), frame: 'white', texts: [['Best Friends', 50, 9, 0.09, 'Fredoka', '#6a58a8']], decor: [['star', 'yellow', 90, 94, 0.09, 12], ['heart', 'pink', 10, 94, 0.09, -10], ['sparkle', 'lav', 90, 10, 0.07]] }),
  T('romantic-photo-journal', 'Romantic Photo Journal', D, 'Romantic', { n: 3, layout: 'feature', bg: tex('paper', '#fdf0f0'), frame: 'white', texts: [['Our Story', 50, 9, 0.09, 'Dancing Script', '#c2417a'], ['page one of many', 50, 95, 0.04, 'Caveat', '#8a809c']], decor: [['flower', 'pink', 90, 8, 0.09], ['tape', 'pink', 16, 18, 0.15, -12]] }),
  T('sweet-love-polaroids', 'Sweet Love Polaroids', D, 'Romantic', { n: 5, layout: 'polaroid', bg: g2('#ffe0e9', '#ffc7d9'), frame: 'polaroid', texts: [['sweet love', 50, 9, 0.08, 'Great Vibes', '#fff']], decor: [['heart', 'red', 10, 92, 0.08], ['heart', 'white', 90, 90, 0.07, 12], ['tape', 'white', 34, 21, 0.14, -8]] }),
  T('couple-memories', 'Couple Memories', D, 'Romantic', { n: 2, layout: 'split', bg: sol('#fff5f7'), frame: 'roundW', r: [0.08, 0.15, 0.84, 0.7], texts: [['Us', 50, 8, 0.14, 'Great Vibes', '#c2417a'], ['two hearts, one story', 50, 92, 0.045, 'Dancing Script', '#8a4a6a']], decor: [['heart', 'red', 50, 50, 0.12]] }),
  T('floral-love-card', 'Floral Love Card', D, 'Romantic', { n: 3, layout: 'stack', bg: g2('#f9e6f0', '#e8f5e9'), frame: 'white', texts: [['With Love', 50, 9, 0.09, 'Great Vibes', '#c2417a']], decor: [['flower', 'pink', 8, 8, 0.14, 10], ['flower', 'yellow', 92, 12, 0.1, -10], ['flower', 'lav', 10, 92, 0.13], ['flower', 'peach', 92, 90, 0.14, 20], ['leaf', 'mint', 22, 96, 0.09]] }),
  T('forever-memories', 'Forever Memories', D, 'Romantic', { n: 6, layout: 'ring', bg: g2('#3d2340', '#7a2f5a'), frame: 'circle', pal: P.dark, texts: [['Forever', 50, 8, 0.1, 'Great Vibes', '#ffd9e8']], decor: [['heart', 'pink', 50, 56, 0.2], ['sparkle', 'yellow', 10, 94, 0.07], ['sparkle', 'white', 90, 92, 0.07]] }),
  // E — Travel & Lifestyle
  T('travel-postcard', 'Travel Postcard', E, 'Travel', { n: 2, layout: 'feature', canvas: 'pc', gap: 20, bg: tex('paper', '#fbf4e4'), frame: 'stamp', pal: P.sky, r: [0.05, 0.1, 0.9, 0.82], texts: [['Greetings from…', 50, 6, 0.06, 'Caveat', '#c2417a']], decor: [['plane', 'blue', 94, 8, 0.07, 15]] }),
  T('summer-vacation', 'Summer Vacation', E, 'Travel', { n: 5, layout: 'scatter', bg: g2('#bfe9ff', '#fff3b0'), frame: 'white', pal: P.sky, texts: [['Summer Vacation', 50, 9, 0.085, 'Pacifico', '#e8875a']], decor: [['sun', 'yellow', 90, 7, 0.14], ['palm', 'mint', 8, 92, 0.15], ['cloud', 'white', 20, 10, 0.18, 0, 1]] }),
  T('beach-memories', 'Beach Memories', E, 'Travel', { n: 4, layout: 'mosaic', bg: g2('#fff2d1', '#bfe7f5'), frame: 'roundW', pal: P.sky, texts: [['Beach Memories', 50, 9, 0.095, 'Dancing Script', '#3d7aa8']], decor: [['shell', 'peach', 10, 93, 0.11, -12], ['shell', 'pink', 90, 93, 0.11, 12], ['sun', 'yellow', 90, 8, 0.11]] }),
  T('adventure-journal', 'Adventure Journal', E, 'Travel', { n: 4, layout: 'feature', bg: tex('kraft', '#d8c39a'), frame: 'white', pal: P.warm, texts: [['Adventure Journal', 50, 9, 0.075, 'Special Elite', '#4a3a22']], decor: [['leaf', 'mint', 10, 94, 0.12, -15], ['clip', 'black', 88, 17, 0.1, 15], ['arrow', 'black', 62, 94, 0.13]] }),
  T('city-trip-memories', 'City Trip Memories', E, 'Travel', { n: 5, layout: 'mosaic', canvas: 'ls', gap: 16, bg: sol('#2b2d42'), frame: 'sharp', pal: P.dark, r: [0.04, 0.2, 0.92, 0.74], texts: [['CITY TRIP', 50, 10, 0.06, 'Bebas Neue', '#ffe28a']], decor: [['camera', 'white', 94, 10, 0.05]] }),
  // F — Special & Creative
  T('film-camera-memories', 'Film Camera Memories', S, 'Retro', { n: 4, layout: 'strip', bg: sol('#1b1b1f'), frame: 'film', pal: P.dark, texts: [['ROLL 01 · 24 EXP', 50, 8, 0.05, 'Special Elite', '#f4efe6']], decor: [['camera', 'white', 90, 94, 0.1, 8]] }),
  T('photo-contact-sheet', 'Photo Contact Sheet', S, 'Retro', { n: 10, layout: 'contact', gap: 16, bg: sol('#f4f1ea'), frame: 'film', pal: P.mono, texts: [['CONTACT SHEET · 10 FRAMES', 50, 8, 0.045, 'Special Elite', '#2b2630']] }),
  T('retro-90s-collage', 'Retro 90s Collage', S, 'Retro', { n: 6, layout: 'scatter', bg: g2('#ffe14d', '#ff6ec7', 60), frame: 'hard', texts: [['RETRO 90s', 50, 9, 0.1, 'Abril Fatface', '#2b2630']], decor: [['star', 'blue', 10, 8, 0.1, 15], ['squiggle', 'black', 80, 93, 0.22], ['star', 'lav', 92, 12, 0.09, -12], ['sparkle', 'white', 10, 94, 0.09]] }),
  T('aesthetic-pinterest-collage', 'Aesthetic Pinterest Collage', S, 'Creative', { n: 7, layout: 'mosaic', gap: 12, bg: sol('#f5ece4'), frame: 'clean', pal: P.warm, filter: 'aesthetic', texts: [['aesthetic', 50, 94, 0.07, 'Playfair Display', '#7a5236']], r: bot }),
  T('creative-freeform-board', 'Creative Freeform Photo Board', S, 'Creative', { n: 8, layout: 'scatter', bg: tex('kraft', '#e8d3b0'), frame: 'polaroid', pal: P.warm, texts: [['Mood Board', 50, 8, 0.085, 'Caveat', '#5b3a22']], decor: [['tape', 'pink', 20, 20, 0.13, -14], ['tape', 'blue', 78, 40, 0.13, 12], ['clip', 'red', 50, 70, 0.08, 10], ['star', 'yellow', 90, 94, 0.08], ['swirl', 'lav', 10, 94, 0.1]] }),
]

export function buildModel(tpl: Template, photoIds: string[] = []): Model {
  const f = CANVAS_FORMATS[tpl.canvas]
  const layout: LayoutState = { id: tpl.layout, n: tpl.n, gap: tpl.gap, seed: 1 + (TEMPLATES.indexOf(tpl) % 13), region: tpl.r }
  const items: Item[] = []
  const under: Item[] = []
  computeSlots(layout, f.w, f.h).forEach((g, i) => items.push(makeSlot(g, tpl.frame, photoIds[i] || null, tpl.filter || 'original')))
  tpl.decor.forEach(([key, pal, x, y, s, a = 0, u = 0]) => {
    const st: StickerItem = { kind: 'sticker', id: uid(), cx: (x / 100) * f.w, cy: (y / 100) * f.h, size: s * f.w, a, svg: stickerSvg(key, pal), flipX: false, flipY: false, opacity: 1, name: key }
    ;(u ? under : items).push(st)
  })
  tpl.texts.forEach(([text, x, y, s, font, color, a = 0]) => items.push(makeText(text, (x / 100) * f.w, (y / 100) * f.h, s * f.w, font, color, f.w * 0.84, a)))
  return { v: 1, w: f.w, h: f.h, bg: tpl.bg, layout, items: [...under, ...items], templateId: tpl.id }
}
export function makeSlot(g: { cx: number; cy: number; w: number; h: number; a: number }, frame: Frame, photoId: string | null = null, filter = 'original'): SlotItem {
  return { kind: 'slot', id: uid(), ...g, photoId, zoom: 1, px: 0, py: 0, flipH: false, flipV: false, fit: false, filter, adj: { ...DEFAULT_ADJ }, frame: { ...frame }, opacity: 1 }
}
export function makeText(text: string, cx: number, cy: number, size: number, font: string, color: string, w: number, a = 0): TextItem {
  return { kind: 'text', id: uid(), cx, cy, w, a, text, font, size, color, align: 'center', spacing: 0, lineH: 1.15, opacity: 1, bold: false, italic: false, underline: false, bg: '', shadow: false }
}
export const DEFAULT_TEMPLATE = TEMPLATES[0]
