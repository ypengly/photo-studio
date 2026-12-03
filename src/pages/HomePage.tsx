import { Link } from 'react-router-dom'
import { Download, Heart, ImagePlus, Layers, LayoutTemplate, Lock, Palette, Sparkles, Wand2 } from 'lucide-react'
import { SiteFooter, SiteHeader, useGoSection } from '../components/common/SiteChrome'
import { CoffeeButton } from '../components/common/Common'
import { TemplateThumb } from '../components/templates/TemplateThumb'
import { TEMPLATES } from '../data/templates'
import { appConfig } from '../config/appConfig'

const byId = (id: string) => TEMPLATES.find((t) => t.id === id)!
const HERO = [['sweet-love-polaroids', '-8deg', '0s', 'left-0 top-10 w-40 sm:w-48'], ['cute-pink-memories', '4deg', '.6s', 'left-24 top-0 z-10 w-44 sm:left-36 sm:w-56'], ['vintage-scrapbook', '-3deg', '1.2s', 'right-0 top-28 w-40 sm:w-52'], ['travel-postcard', '6deg', '.3s', 'left-6 bottom-0 z-20 w-52 sm:left-20 sm:w-64'], ['kawaii-polaroid-wall', '-5deg', '.9s', 'right-6 bottom-2 w-36 sm:w-44']]
const FEATURES = [
  [LayoutTemplate, '50 beautiful templates', 'Cute, scrapbook, minimal, romantic and travel designs.'], [ImagePlus, 'Up to 10 photos', 'Drag in a handful of photos and they fill the layout.'],
  [Download, 'HD downloads', 'PNG, JPG or WebP up to 4× resolution.'], [Wand2, 'Easy photo editing', 'Crop, zoom, rotate, flip and reposition.'],
  [Palette, 'Filters & effects', '20 filters and 11 sliders with live preview.'], [Layers, 'Custom layouts', 'Switch layout or photo count without starting over.'],
  [Lock, 'No account needed', 'Your photos never leave your device.'],
] as const

export default function HomePage() {
  const go = useGoSection()
  return (
    <div className="min-h-full bg-cream">
      <SiteHeader />
      <section className="relative overflow-hidden bg-gradient-to-b from-blush/60 via-lavender/40 to-cream">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
          <div>
            <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">Turn Your Photos Into Beautiful Memories</h1>
            <p className="mt-4 max-w-md text-lg text-mute">Create cute photo cards, collages, postcards and scrapbook designs in seconds.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/editor" className="btn-primary px-6 py-3 text-base"><Sparkles size={18} /> Create Your Design</Link>
              <Link to="/templates" className="btn-soft px-6 py-3 text-base">Explore Templates</Link>
            </div>
          </div>
          <div className="relative mx-auto h-[380px] w-full max-w-md sm:h-[440px]" aria-hidden>
            {HERO.map(([id, r, d, pos]) => <div key={id} className={`absolute ${pos} animate-float overflow-hidden rounded-2xl bg-white p-1 shadow-soft`} style={{ ['--r' as any]: r, animationDelay: d }}><TemplateThumb tpl={byId(id)} className="rounded-xl" /></div>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-5 flex items-end justify-between"><h2 className="font-display text-2xl font-semibold">A few favourites</h2><Link to="/templates" className="text-sm font-bold text-lavDeep">See all 50</Link></div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {['pastel-heart-collage', 'travel-journal', 'elegant-black-white', 'film-camera-memories', 'floral-love-card', 'summer-vacation', 'retro-90s-collage', 'modern-magazine-layout'].map((id) => (
            <Link key={id} to={`/editor?t=${id}`} className="overflow-hidden rounded-2xl bg-white p-1.5 shadow-soft transition hover:-translate-y-1"><div className="overflow-hidden rounded-xl"><TemplateThumb tpl={byId(id)} /></div><div className="px-1 py-2 text-sm font-bold">{byId(id).name}</div></Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6">
        <h2 className="mb-5 font-display text-2xl font-semibold">Everything you need, nothing you don’t</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(([Icon, t, d]) => <div key={t} className="card p-5"><div className="mb-3 grid h-10 w-10 place-items-center rounded-2xl bg-lavender text-lavDeep"><Icon size={20} /></div><div className="font-bold">{t}</div><p className="mt-1 text-sm text-mute">{d}</p></div>)}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12">
        <h2 className="mb-5 font-display text-2xl font-semibold">How to use</h2>
        <ol className="grid gap-4 md:grid-cols-4">
          {['Choose a template or start from the default.', 'Add up to 10 photos — drag them in or browse.', 'Crop, filter, add text and stickers, change the background.', 'Preview and download as PNG, JPG or WebP.'].map((s, i) => <li key={i} className="card flex gap-3 p-5 text-sm"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blushDeep text-xs font-bold text-white">{i + 1}</span>{s}</li>)}
        </ol>
        <p className="mt-4 text-sm text-mute">Your design is saved automatically in this browser. Use Projects → Export project file for a backup.</p>
      </section>

      <section id="about" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-8">
        <div className="card bg-gradient-to-br from-blush/60 to-lavender/60 p-8 text-center">
          <Heart className="mx-auto mb-2 fill-blushDeep text-blushDeep" />
          <h2 className="font-display text-2xl font-semibold">Made with Love by YPengly</h2>
          <p className="mx-auto mt-2 max-w-lg text-ink/80">A little creative space for turning everyday photos into beautiful memories. Designed to be simple, fun and free to use.</p>
          <p className="mx-auto mt-4 max-w-lg text-sm text-ink/70">If you enjoy this little creative studio, consider supporting its development. Every coffee helps me create more fun tools for everyone.</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3"><CoffeeButton /><a className="btn-soft" href={appConfig.telegramUrl} target="_blank" rel="noopener noreferrer">Telegram</a></div>
        </div>
      </section>
      <SiteFooter />
    </div>
  )
}
