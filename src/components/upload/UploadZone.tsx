import { useRef, useState } from 'react'
import { ImagePlus, UploadCloud } from 'lucide-react'
import { addPhotos } from '../../features/photo-editing/photos'
import { appConfig } from '../../config/appConfig'

export function UploadZone({ big = false }: { big?: boolean }) {
  const ref = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const pick = (fl: FileList | null) => { if (fl && fl.length) addPhotos([...fl]); if (ref.current) ref.current.value = '' }
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files) }}
      className={`rounded-3xl border-2 border-dashed text-center transition ${over ? 'border-lavDeep bg-lavender/70' : 'border-lavender bg-white/70'} ${big ? 'p-10' : 'p-4'}`}
    >
      <div className={`mx-auto mb-2 grid place-items-center rounded-2xl bg-blush text-blushDeep ${big ? 'h-16 w-16' : 'h-11 w-11'}`}><UploadCloud size={big ? 30 : 22} /></div>
      <div className={`font-display font-semibold ${big ? 'text-xl' : 'text-base'}`}>{big ? 'Drop your photos here' : 'Drag photos here'}</div>
      <p className="mt-1 text-xs text-mute">JPG, PNG, WebP and more · up to {appConfig.maxPhotos} photos · stays on your device</p>
      <button className="btn-primary mt-3" onClick={() => ref.current?.click()}><ImagePlus size={16} /> Browse photos</button>
      <input ref={ref} type="file" accept="image/*" multiple hidden onChange={(e) => pick(e.target.files)} />
    </div>
  )
}
