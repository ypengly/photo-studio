# Cute Photo Studio — by YPengly

A free, private, browser-only studio for photo cards, collages, postcards and scrapbook pages.
React + TypeScript + Vite + Tailwind + **Fabric.js 5** + Zustand + IndexedDB. Photos never leave the device.

## Run it
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/ (uses relative paths + hash routing, so any static host works)
npm run preview
npm run typecheck  # optional
```
Needs Node 18+. Fonts load from Google Fonts (works offline with fallback fonts).

## Set your Telegram link
Edit **`src/config/appConfig.ts`** → `telegramUrl`. It is used by every "Buy Me a Coffee ☕" button (home, about, footer, editor toolbar, projects dialog).

## What's inside
| Area | Where |
|---|---|
| 50 templates (data, not code) | `src/data/templates.ts` |
| 13 layout generators (1–10 photos) | `src/data/layouts.ts` |
| 20 filters + 11 adjustments | `src/data/filters.ts`, pixel pipeline in `src/features/photo-editing/render.ts` |
| Vector sticker library (18 categories) | `src/data/stickers.ts` |
| Canvas engine (Fabric, undo/redo, export) | `src/canvas/engine.ts` |
| Storage (IndexedDB, project files) | `src/services/storageService.ts` |
| UI | `src/components/*`, `src/pages/*` |

### Add a template
Add one `T('id', 'Name', category, 'Style', { n, layout, bg, frame, texts, decor })` line to `TEMPLATES`. Positions are percentages of the canvas; `layout` is any key of `LAYOUTS`; `frame` is a key of `F`. Thumbnails are generated automatically.

## How export stays sharp
The Fabric canvas always keeps its true pixel size (e.g. 1080×1350); zoom only changes the CSS size. On export, every photo frame is re-rendered from the original photo at the export scale, text/stickers are vector, and the canvas is rendered with a multiplier (1×–4× or custom width). On iPhone/Safari the maximum canvas area is ~16 MP, so very large sizes are automatically reduced and the dialog tells you.

## Shortcuts
Ctrl/⌘+Z undo · Ctrl+Y or Ctrl+Shift+Z redo · Delete remove · Ctrl+D duplicate · Esc deselect. Shortcuts are ignored while typing. Double-click a photo to crop it; pinch with two fingers to zoom on touch screens.

## Known limits
- WebP export needs a browser that can encode WebP (Chrome, Edge, Firefox); Safari saves PNG instead and says so.
- Blur uses `ctx.filter` where available, with a lower-quality fallback in older Safari.
- Photos above 4096 px are downsized in memory for speed; the original file is kept for saving.
- Projects live in browser storage; clearing site data deletes them — use **Projects → Export file** for backups.
