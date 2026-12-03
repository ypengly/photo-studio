import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Camera, Send } from 'lucide-react'
import { appConfig } from '../../config/appConfig'
import { CoffeeButton } from './Common'

export function useGoSection() {
  const nav = useNavigate(), loc = useLocation()
  return (id: string) => {
    const go = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    if (loc.pathname === '/') go(); else { nav('/'); setTimeout(go, 150) }
  }
}

export function SiteHeader() {
  const go = useGoSection()
  return (
    <header className="sticky top-0 z-30 border-b border-white/60 bg-cream/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold"><span className="grid h-9 w-9 place-items-center rounded-2xl bg-blush text-blushDeep"><Camera size={19} /></span>Cute Photo Studio</Link>
        <nav className="hidden items-center gap-1 text-sm font-semibold md:flex">
          <Link className="btn-ghost" to="/templates">Templates</Link>
          <button className="btn-ghost" onClick={() => go('how')}>How to use</button>
          <button className="btn-ghost" onClick={() => go('about')}>About</button>
        </nav>
        <Link to="/editor" className="btn-primary">Create</Link>
      </div>
    </header>
  )
}

export function SiteFooter() {
  const go = useGoSection()
  return (
    <footer className="mt-16 bg-lavender/50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="font-display text-xl font-semibold">Cute Photo Studio</div>
          <p className="mt-2 max-w-sm text-sm text-mute">Photos stay on your device — everything is made right in your browser. Free, with no account.</p>
          <CoffeeButton className="mt-4" />
        </div>
        <div className="flex flex-col items-start gap-2 text-sm font-semibold">
          <button onClick={() => go('about')} className="hover:text-lavDeep">About YPengly</button>
          <button onClick={() => go('how')} className="hover:text-lavDeep">How to use</button>
          <a href={appConfig.telegramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-lavDeep"><Send size={14} /> Telegram</a>
        </div>
        <div className="text-sm text-mute">Donate me a coffee keeps new templates coming.</div>
      </div>
      <div className="border-t border-white/70 py-4 text-center text-xs text-mute">© {appConfig.year} {appConfig.brand}. Made with love.</div>
    </footer>
  )
}
