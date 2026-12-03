import { ReactNode } from 'react'
import { Coffee, X, RotateCcw } from 'lucide-react'
import { appConfig } from '../../config/appConfig'
import { useEditor } from '../../store/editorStore'

export function Toast() {
  const t = useEditor((s) => s.toast)
  if (!t) return null
  const c = t.kind === 'err' ? 'bg-red-50 text-red-700 border-red-200' : t.kind === 'ok' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-white text-ink border-lavender'
  return <div role="status" className={`fixed bottom-24 left-1/2 z-[100] max-w-[92vw] -translate-x-1/2 animate-pop rounded-2xl border px-4 py-3 text-sm font-semibold shadow-soft lg:bottom-6 ${c}`}>{t.msg}</div>
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-cream p-5 shadow-soft animate-pop sm:rounded-3xl ${wide ? 'sm:max-w-3xl' : 'sm:max-w-md'}`} role="dialog" aria-label={title}>
        <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-xl font-semibold">{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
        {children}
      </div>
    </div>
  )
}

export function Slider({ label, value, min, max, step = 1, onChange, onReset, unit = '' }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; onReset?: () => void; unit?: string }) {
  return (
    <div className="mb-2.5">
      <div className="mb-1 flex items-center justify-between text-xs font-semibold text-mute">
        <span>{label}</span>
        <span className="flex items-center gap-1 text-ink">{Math.round(value * 100) / 100}{unit}{onReset && <button className="text-mute hover:text-lavDeep" onClick={onReset} aria-label={`Reset ${label}`}><RotateCcw size={12} /></button>}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} aria-label={label} />
    </div>
  )
}

export function CoffeeButton({ className = '', compact = false }: { className?: string; compact?: boolean }) {
  return (
    <a href={appConfig.telegramUrl} target="_blank" rel="noopener noreferrer" className={`group inline-flex items-center gap-2 rounded-2xl bg-butter px-5 py-3 text-sm font-bold text-[#7a5a10] shadow-[0_4px_0_0_rgba(232,184,48,.55)] transition hover:-translate-y-0.5 active:translate-y-0.5 ${className}`}>
      <Coffee size={18} className="origin-bottom group-hover:animate-wiggle" />{compact ? 'Buy me a coffee' : 'Buy Me a Coffee ☕'}
    </a>
  )
}

export function Swatch({ color, active, onClick, label }: { color: string; active?: boolean; onClick: () => void; label?: string }) {
  return <button aria-label={label || color} onClick={onClick} className={`h-9 w-9 rounded-xl border-2 transition hover:scale-110 ${active ? 'border-lavDeep' : 'border-white'} shadow-sm`} style={{ background: color }} />
}
