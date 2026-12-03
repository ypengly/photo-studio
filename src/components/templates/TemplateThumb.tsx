import { memo, useMemo } from 'react'
import { Heart } from 'lucide-react'
import { buildModel, CATEGORIES, Template, TEMPLATES } from '../../data/templates'
import { stickerInner } from '../../data/stickers'
import { useEditor } from '../../store/editorStore'
import { useState } from 'react'

const cache = new Map<string, ReturnType<typeof buildModel>>()
const modelOf = (t: Template) => { let m = cache.get(t.id); if (!m) { m = buildModel(t); cache.set(t.id, m) } return m }

export const TemplateThumb = memo(function TemplateThumb({ tpl, className = '' }: { tpl: Template; className?: string }) {
  const m = useMemo(() => modelOf(tpl), [tpl])
  const b = m.bg, gid = 'g-' + tpl.id
  const a = (b.angle * Math.PI) / 180
  let si = 0
  return (
    <svg viewBox={`0 0 ${m.w} ${m.h}`} className={`block h-auto w-full ${className}`} role="img" aria-label={`${tpl.name} preview`}>
      <defs>
        {b.type === 'gradient' && <linearGradient id={gid} x1={0.5 - Math.cos(a) / 2} y1={0.5 - Math.sin(a) / 2} x2={0.5 + Math.cos(a) / 2} y2={0.5 + Math.sin(a) / 2}><stop offset="0" stopColor={b.c1} /><stop offset="1" stopColor={b.c2} /></linearGradient>}
        {b.type === 'texture' && (b.kind === 'lines' || b.kind === 'grid') && <pattern id={gid} width="40" height="40" patternUnits="userSpaceOnUse"><path d={b.kind === 'lines' ? 'M0 36H40' : 'M0 0H40M0 0V40'} stroke="rgba(110,140,200,.3)" strokeWidth="2" /></pattern>}
        <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#3c2850" floodOpacity=".25" /></filter>
      </defs>
      <rect width={m.w} height={m.h} fill={b.type === 'gradient' ? `url(#${gid})` : b.c1} />
      {b.type === 'texture' && (b.kind === 'lines' || b.kind === 'grid') && <rect width={m.w} height={m.h} fill={`url(#${gid})`} />}
      {m.items.map((it: any) => {
        if (it.kind === 'slot') {
          const f = it.frame, mn = Math.min(it.w, it.h), circ = f.type === 'circle'
          let ins = { l: f.border, t: f.border, r: f.border, b: f.border }
          if (f.type === 'polaroid') { const k = Math.max(8, mn * 0.07); ins = { l: k, t: k, r: k, b: k * 3.4 } }
          if (f.type === 'film') ins = { l: mn * 0.05, t: it.h * 0.15, r: mn * 0.05, b: it.h * 0.15 }
          if (f.type === 'stamp') { const k = Math.max(14, f.border + 8); ins = { l: k, t: k, r: k, b: k } }
          const pw = it.w - ins.l - ins.r, ph = it.h - ins.t - ins.b
          const col = tpl.pal[si++ % tpl.pal.length]
          const rad = circ ? mn / 2 : f.radius
          return (
            <g key={it.id} transform={`translate(${it.cx} ${it.cy}) rotate(${it.a})`} filter={f.shadow ? 'url(#sh)' : undefined}>
              {circ ? <ellipse rx={it.w / 2} ry={it.h / 2} fill={f.color} /> : <rect x={-it.w / 2} y={-it.h / 2} width={it.w} height={it.h} rx={Math.min(rad, mn / 2)} fill={f.type === 'film' ? '#17151a' : f.color} />}
              <svg x={-it.w / 2 + ins.l} y={-it.h / 2 + ins.t} width={pw} height={ph} viewBox="0 0 100 100" preserveAspectRatio="none">
                <rect width="100" height="100" rx={circ ? 50 : Math.max(0, rad - f.border) / Math.min(pw, ph) * 100} fill={col} />
              </svg>
              <path d={`M${-it.w / 2 + ins.l} ${it.h / 2 - ins.b} L${-it.w / 2 + ins.l + pw * 0.35} ${it.h / 2 - ins.b - ph * 0.38} L${-it.w / 2 + ins.l + pw * 0.55} ${it.h / 2 - ins.b - ph * 0.15} L${-it.w / 2 + ins.l + pw * 0.75} ${it.h / 2 - ins.b - ph * 0.3} L${-it.w / 2 + ins.l + pw} ${it.h / 2 - ins.b} Z`} fill="#fff" opacity=".45" />
            </g>
          )
        }
        if (it.kind === 'sticker')
          return <g key={it.id} transform={`translate(${it.cx} ${it.cy}) rotate(${it.a})`}><svg x={-it.size / 2} y={-it.size / 2} width={it.size} height={it.size} viewBox="0 0 100 100" overflow="visible" dangerouslySetInnerHTML={{ __html: stickerInner(it.svg) }} /></g>
        return <text key={it.id} x={it.cx} y={it.cy} textAnchor="middle" dominantBaseline="middle" fontSize={it.size} fontFamily={`'${it.font}', cursive`} fill={it.color} transform={`rotate(${it.a} ${it.cx} ${it.cy})`}>{it.text}</text>
      })}
    </svg>
  )
})

export function TemplateCard({ tpl, onPick }: { tpl: Template; onPick: (t: Template) => void }) {
  const fav = useEditor((s) => s.favs.includes(tpl.id)), toggle = useEditor((s) => s.toggleFav)
  return (
    <div className="group relative">
      <button onClick={() => onPick(tpl)} className="block w-full overflow-hidden rounded-2xl bg-white p-1.5 text-left shadow-soft transition hover:-translate-y-1" aria-label={`Use template ${tpl.name}`}>
        <div className="overflow-hidden rounded-xl"><TemplateThumb tpl={tpl} /></div>
        <div className="px-1.5 pb-1 pt-2"><div className="truncate text-sm font-bold">{tpl.name}</div><div className="text-xs text-mute">{tpl.n} photo{tpl.n > 1 ? 's' : ''} · {tpl.style}</div></div>
      </button>
      <button onClick={() => toggle(tpl.id)} aria-pressed={fav} aria-label={fav ? 'Remove favourite' : 'Add favourite'} className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/90 shadow"><Heart size={16} className={fav ? 'fill-blushDeep text-blushDeep' : 'text-mute'} /></button>
    </div>
  )
}

const STYLES = [...new Set(TEMPLATES.map((t) => t.style))]
const BUCKETS: [string, (n: number) => boolean][] = [['Any', () => true], ['1–2', (n) => n <= 2], ['3–4', (n) => n >= 3 && n <= 4], ['5–6', (n) => n >= 5 && n <= 6], ['7–10', (n) => n >= 7]]
export function TemplateBrowser({ onPick, compact = false }: { onPick: (t: Template) => void; compact?: boolean }) {
  const favs = useEditor((s) => s.favs)
  const [q, setQ] = useState(''), [cat, setCat] = useState('All'), [style, setStyle] = useState('All'), [bk, setBk] = useState(0), [onlyFav, setOnlyFav] = useState(false)
  const list = TEMPLATES.filter((t) => (cat === 'All' || t.cat === cat) && (style === 'All' || t.style === style) && BUCKETS[bk][1](t.n) && (!onlyFav || favs.includes(t.id)) && (!q || (t.name + t.style + t.cat).toLowerCase().includes(q.toLowerCase())))
  const row = 'hide-scroll -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1'
  return (
    <div>
      <input className="field mb-2" placeholder="Search templates…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search templates" />
      <div className={row}>{['All', ...CATEGORIES].map((c) => <button key={c} onClick={() => setCat(c)} className={`chip shrink-0 ${cat === c ? 'on' : ''}`}>{c}</button>)}</div>
      <div className={`${row} mt-1.5`}>{['All', ...STYLES].map((c) => <button key={c} onClick={() => setStyle(c)} className={`chip shrink-0 ${style === c ? 'on' : ''}`}>{c}</button>)}</div>
      <div className={`${row} mt-1.5`}>
        <button onClick={() => setOnlyFav(!onlyFav)} className={`chip flex shrink-0 items-center gap-1 ${onlyFav ? 'on' : ''}`}><Heart size={12} /> Favorites</button>
        {BUCKETS.map(([l], i) => <button key={l} onClick={() => setBk(i)} className={`chip shrink-0 ${bk === i ? 'on' : ''}`}>{i ? l + ' photos' : 'Any photos'}</button>)}
      </div>
      <div className="mb-2 mt-2 text-xs text-mute">{list.length} template{list.length === 1 ? '' : 's'}</div>
      {list.length === 0 ? <div className="grid place-items-center rounded-2xl bg-white/70 py-10 text-center text-sm text-mute">No templates match yet.<br />Try clearing a filter.</div> :
        <div className={`grid gap-3 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'}`}>{list.map((t) => <TemplateCard key={t.id} tpl={t} onPick={onPick} />)}</div>}
    </div>
  )
}
