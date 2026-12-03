export const FONTS = [
  { name: 'Fredoka', label: 'Fredoka (cute)' },
  { name: 'Pacifico', label: 'Pacifico (cute script)' },
  { name: 'Quicksand', label: 'Quicksand (soft modern)' },
  { name: 'Caveat', label: 'Caveat (handwritten)' },
  { name: 'Patrick Hand', label: 'Patrick Hand (handwritten)' },
  { name: 'Shadows Into Light', label: 'Shadows Into Light' },
  { name: 'Dancing Script', label: 'Dancing Script (elegant)' },
  { name: 'Great Vibes', label: 'Great Vibes (calligraphy)' },
  { name: 'Playfair Display', label: 'Playfair Display (serif)' },
  { name: 'Lora', label: 'Lora (serif)' },
  { name: 'Abril Fatface', label: 'Abril Fatface (display)' },
  { name: 'Special Elite', label: 'Special Elite (typewriter)' },
  { name: 'Bebas Neue', label: 'Bebas Neue (bold modern)' },
  { name: 'Poppins', label: 'Poppins (modern)' },
]
export async function ensureFonts(names: string[]) {
  if (!('fonts' in document)) return
  try {
    await Promise.race([
      Promise.all([...new Set(names)].map((n) => (document as any).fonts.load(`32px "${n}"`))),
      new Promise((r) => setTimeout(r, 2500)),
    ])
  } catch { /* offline: fall back to system fonts */ }
}
