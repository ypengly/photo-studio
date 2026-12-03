# 🌸 Cute Photo Studio — by YPengly

<div align="center">

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Fabric.js](https://img.shields.io/badge/Fabric.js-5-FF6B6B?style=for-the-badge)
![Zustand](https://img.shields.io/badge/Zustand-State-2C3E50?style=for-the-badge)
![IndexedDB](https://img.shields.io/badge/Storage-IndexedDB-FFA500?style=for-the-badge)
![Private](https://img.shields.io/badge/Privacy-Photos_Never_Leave-22C55E?style=for-the-badge)
![Browser Only](https://img.shields.io/badge/Browser-Only-4CAF50?style=for-the-badge)

**A free, private, browser-only studio for photo cards, collages, postcards, and scrapbook pages.**

*50 templates · 13 layout generators · 20 filters · 11 adjustments · 18 sticker categories*

[🚀 Run It](#-run-it) • [✨ What's Inside](#-whats-inside) • [🏗️ Architecture](#️-architecture) • [🔍 How Export Stays Sharp](#-how-export-stays-sharp)

</div>

---

## 📖 Overview

**Cute Photo Studio** is a **free, private, browser-only studio** for photo cards, collages, postcards, and scrapbook pages.

### Core Idea

> **Photos never leave the device.**
>
> **No accounts. No backend. No uploads.** **Everything runs in your browser.**

### The Studio Flow

```mermaid
flowchart LR
    Pick["🎨 Pick a template<br/><em>50 to choose from</em>"] --> Add["📸 Add photos<br/><em>layouts 1–10 photos</em>"]
    Add --> Style["🎨 Style<br/>filters · adjustments<br/>stickers · text"]
    Style --> Crop["✂️ Crop<br/><em>double-click a photo</em>"]
    Crop --> Export["📤 Export<br/><em>1×–4× or custom width</em>"]
    Export --> Save["💾 Save to Projects<br/><em>IndexedDB</em>"]

    style Pick fill:#61DAFB,color:#000
    style Add fill:#8B5CF6,color:#fff
    style Style fill:#FFB454,color:#000
    style Crop fill:#FF6B6B,color:#fff
    style Export fill:#22C55E,color:#fff
    style Save fill:#0f3460,color:#fff
```

---

## 🚀 Run It

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/
npm run preview
npm run typecheck  # optional
```

**Needs Node 18+.**

> 💡 **The build uses relative paths + hash routing — so any static host works.**
>
> **Fonts load from Google Fonts** *(works offline with fallback fonts)*.

### ☕ Set Your Telegram Link

**Edit `src/config/appConfig.ts` → `telegramUrl`.**

> 💡 **It's used by every "Buy Me a Coffee ☕" button** *(home, about, footer, editor toolbar, projects dialog)*.

---

## ✨ What's Inside

<div align="center">

| 🎨 50 Templates | 📐 13 Layout Generators |
|:---:|:---:|
| **Data, not code** — `src/data/templates.ts` | **For 1–10 photos** — `src/data/layouts.ts` |
| **🎞️ 20 Filters + 11 Adjustments** | **🌟 Vector Sticker Library** |
| **Pixel pipeline in `src/features/photo-editing/render.ts`** | **18 categories** — `src/data/stickers.ts` |
| **🖌️ Canvas Engine** | **💾 Storage** |
| **Fabric.js · undo/redo · export** — `src/canvas/engine.ts` | **IndexedDB · project files** — `src/services/storageService.ts` |
| **🖥️ UI** | |
| `src/components/*` · `src/pages/*` | |

</div>

### ➕ Add a Template

**Add one line to `TEMPLATES`:**

```js
T('id', 'Name', category, 'Style', { n, layout, bg, frame, texts, decor })
```

<div align="center">

| Field | Meaning |
|:-----:|---------|
| **Positions** | **Percentages of the canvas** |
| **`layout`** | **Any key of `LAYOUTS`** |
| **`frame`** | **A key of `F`** |
| **Thumbnails** | **Generated automatically** |

</div>

---

## 🏗️ Architecture

### System Overview

```mermaid
flowchart TB
    subgraph UI["🖥️ UI Layer"]
        Components["components/*"]
        Pages["pages/*"]
    end

    subgraph CANVAS["🎨 Canvas Engine"]
        Engine["canvas/engine.ts<br/>Fabric.js<br/>undo/redo · export"]
    end

    subgraph DATA["📦 Data"]
        Templates["templates.ts<br/>50 templates"]
        Layouts["layouts.ts<br/>13 generators"]
        Filters["filters.ts<br/>20 filters · 11 adjustments"]
        Stickers["stickers.ts<br/>18 categories"]
    end

    subgraph EDITING["🖌️ Photo Editing"]
        Render["photo-editing/render.ts<br/>pixel pipeline"]
    end

    subgraph STATE["⚙️ State"]
        Zustand["Zustand store"]
    end

    subgraph STORAGE["💾 Storage"]
        IDB[("IndexedDB<br/>projects · photos")]
    end

    subgraph CONFIG["🔧 Config"]
        Config["appConfig.ts<br/>telegramUrl"]
    end

    UI --> CANVAS
    UI --> STATE
    CANVAS --> DATA
    CANVAS --> EDITING
    STATE --> STORAGE
    CONFIG --> UI

    style UI fill:#61DAFB,color:#000
    style CANVAS fill:#FF6B6B,color:#fff
    style DATA fill:#22C55E,color:#fff
    style EDITING fill:#8B5CF6,color:#fff
    style STATE fill:#FFB454,color:#000
    style STORAGE fill:#316192,color:#fff
    style CONFIG fill:#FFD700,color:#000
```

### 📂 Project Layout

```
cute-photo-studio/
├── src/
│   ├── config/
│   │   └── appConfig.ts       telegramUrl
│   │
│   ├── data/
│   │   ├── templates.ts       50 templates
│   │   ├── layouts.ts         13 layout generators (1–10 photos)
│   │   ├── filters.ts         20 filters + 11 adjustments
│   │   └── stickers.ts        vector sticker library (18 categories)
│   │
│   ├── canvas/
│   │   └── engine.ts          Fabric.js canvas engine
│   │                          undo/redo · export
│   │
│   ├── services/
│   │   └── storageService.ts  IndexedDB · project files
│   │
│   ├── features/
│   │   └── photo-editing/
│   │       └── render.ts      pixel pipeline
│   │
│   ├── components/            UI components
│   └── pages/                 UI pages
```

### Design Principles

<div align="center">

| Principle | Implementation |
|:---------:|---------------|
| **🔒 Privacy by architecture** | **Photos never leave the device** — **no uploads, no accounts, no backend** |
| **📦 Content is data** | **50 templates, 13 layouts, 20 filters, 18 sticker categories** — **all in `src/data/`** |
| **🎨 One canvas engine** | **Fabric.js handles undo/redo and export** — **no duplication** |
| **🔍 True-size rendering** | **The Fabric canvas keeps its true pixel size** — **zoom only changes the CSS size** |
| **📤 Vector-fresh exports** | **Photo frames re-render from the original at export scale** — **text and stickers stay vector** |
| **📱 iPhone-aware** | **Canvas area capped around 16 MP on iOS** — **very large sizes are automatically reduced with a clear message** |
| **⌨️ Shortcut-first** | **Undo, redo, delete, duplicate, deselect** — **ignored while typing** |
| **🖱️ Double-click to crop** | **Pinch to zoom on touch** |

</div>

---

## 🔍 How Export Stays Sharp

> **This is the trick that keeps the output crisp at every size.**

<div align="center">

| Step | What Happens |
|:----:|-------------|
| **1** | **The Fabric canvas always keeps its true pixel size** *(e.g. 1080×1350)* — **zoom only changes the CSS size** |
| **2** | **On export, every photo frame is re-rendered from the ORIGINAL photo at the export scale** |
| **3** | **Text and stickers are vector** — **they scale cleanly** |
| **4** | **The canvas is rendered with a multiplier** *(1×–4× or custom width)* |
| **5** | **On iPhone/Safari the maximum canvas area is ~16 MP** — **very large sizes are automatically reduced and the dialog tells you** |

</div>

---

## ⌨️ Shortcuts

<div align="center">

| Shortcut | Action |
|:--------:|--------|
| **`Ctrl/⌘+Z`** | **Undo** |
| **`Ctrl+Y`** or **`Ctrl+Shift+Z`** | **Redo** |
| **`Delete`** | **Remove** |
| **`Ctrl+D`** | **Duplicate** |
| **`Esc`** | **Deselect** |

</div>

> 💡 **Shortcuts are ignored while typing.**
>
> **Double-click a photo to crop it.**
>
> **Pinch with two fingers to zoom on touch screens.**

---

## ⚠️ Known Limits

<div align="center">

| Limit | Details |
|:-----:|---------|
| **🖼️ WebP export** | **Needs a browser that can encode WebP** *(Chrome, Edge, Firefox)* — **Safari saves PNG instead and says so** |
| **🌫️ Blur** | **Uses `ctx.filter` where available** — **with a lower-quality fallback in older Safari** |
| **📷 Large photos** | **Photos above 4096 px are downsized in memory for speed** — **the original file is kept for saving** |
| **💾 Projects** | **Live in browser storage** — **clearing site data deletes them** — **use Projects → Export file for backups** |

</div>

---

## 🗺️ Roadmap

### ✅ Current

- [x] React + TypeScript + Vite + Tailwind foundation
- [x] Fabric.js 5 canvas engine with undo/redo and export
- [x] Zustand state management
- [x] IndexedDB project storage
- [x] **50 templates** as data — thumbnails generated automatically
- [x] **13 layout generators** for 1–10 photos
- [x] **20 filters and 11 adjustments** via a pixel pipeline
- [x] **Vector sticker library** with 18 categories
- [x] Canvas engine with undo/redo
- [x] IndexedDB project storage
- [x] Configurable Telegram link in `appConfig.ts`
- [x] "Buy Me a Coffee" buttons on home, about, footer, editor toolbar, and projects dialog
- [x] Static build with relative paths and hash routing — deployable to any static host
- [x] Google Fonts with offline fallback fonts
- [x] True-size canvas rendering — zoom only changes CSS size
- [x] **Sharp exports**: photo frames re-rendered from the original at export scale; text and stickers stay vector; 1×–4× or custom width
- [x] **iPhone/Safari-aware**: canvas area capped around 16 MP, large sizes auto-reduced with a clear message
- [x] Undo, redo, delete, duplicate, and deselect shortcuts — ignored while typing
- [x] Double-click to crop a photo
- [x] Pinch to zoom on touch screens
- [x] WebP export with PNG fallback and a clear message on Safari
- [x] Blur via `ctx.filter` with a fallback for older Safari
- [x] Photos above 4096 px downsized in memory with the original file kept
- [x] Honest known-limits section

### 🔜 Future Ideas

- [ ] **Additional templates** beyond the current 50
- [ ] **Additional layout generators** beyond 1–10 photos
- [ ] **Additional filters** and adjustments
- [ ] **Additional sticker categories**
- [ ] **Text effects** — shadows, gradients, curved text
- [ ] **Layer panel** — full z-order visibility with drag-to-reorder
- [ ] **Bulk export** — multiple pages at once
- [ ] **Cloud sync** *(opt-in)* — for projects across devices
- [ ] **PWA support** — install and use offline
- [ ] **Localization** — bilingual UI

---

## 🤝 Contributing

Contributions are welcome. Please:

1. Fork the repository
2. **Keep it private by architecture** — no uploads, no accounts, no backend
3. **Keep content in `src/data/`** — templates, layouts, filters, and stickers are data
4. **Keep the canvas engine centralized** — Fabric.js handles undo/redo and export
5. **Preserve true-size rendering** — zoom must never change the export resolution
6. **Preserve the re-render-on-export trick** — photo frames must re-render from the original
7. **Keep the iPhone/Safari canvas cap** — very large sizes must reduce with a clear message
8. **Keep shortcuts ignored while typing**
9. **Update the Known Limits section** when you change a limitation
10. Submit a Pull Request

### Guidelines

- **Never upload photos** — they stay on the device
- **Never require an account**
- **Never reduce export quality silently**
- **Never break IndexedDB compatibility** without a migration path
- **Never present a stub as a feature**

---

## 📜 License

MIT — see [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgments

- **Fabric.js** — for a canvas engine that makes undo/redo and export approachable
- **Every creator who's ever wanted a cute photo card without opening a heavyweight editor** — this one's for you

---

<div align="center">

### 🌸 DESIGN. CUTE. EXPORT. SAVE.

**A free, private, browser-only studio for photo cards, collages, postcards, and scrapbook pages.**

**Photos never leave the device.**

<br>

> 💾 **Projects live in browser storage — use Projects → Export file for backups.**

<br>

### by YPengly

<br>

⭐ If Cute Photo Studio made something lovely, consider giving it a star.

<br>

[⬆ Back to Top](#-cute-photo-studio--by-ypengly)

</div>
