import { useNavigate } from 'react-router-dom'
import { SiteFooter, SiteHeader } from '../components/common/SiteChrome'
import { TemplateBrowser } from '../components/templates/TemplateThumb'

export default function TemplatesPage() {
  const nav = useNavigate()
  return (
    <div className="min-h-full bg-cream">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pt-8">
        <h1 className="font-display text-3xl font-semibold">Pick a template</h1>
        <p className="mb-5 mt-1 text-mute">50 layouts to start from. You can change every photo, colour, sticker and word afterwards.</p>
        <TemplateBrowser onPick={(t) => nav(`/editor?t=${t.id}`)} />
      </main>
      <SiteFooter />
    </div>
  )
}
