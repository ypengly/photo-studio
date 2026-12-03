// Vector sticker library: every sticker is an SVG (viewBox 100x100) drawn from a shape + two colours.
export const PAL: Record<string, [string, string]> = {
  pink: ['#ff9ec4', '#e0508c'], lav: ['#c9b6f5', '#8b6bd6'], blue: ['#a9d6f5', '#5a9fd4'], yellow: ['#ffe28a', '#e8b830'],
  mint: ['#b6ecd0', '#5bb890'], peach: ['#ffc9a8', '#e8875a'], red: ['#ff7a8a', '#d63d57'], white: ['#ffffff', '#c8b8d8'],
  kraft: ['#d9b98c', '#a67c4e'], black: ['#4a4352', '#2b2630'],
}
const face = '<circle cx="38" cy="58" r="4" fill="#4a3b47"/><circle cx="62" cy="58" r="4" fill="#4a3b47"/><circle cx="29" cy="66" r="6" fill="#ff9fb5" opacity=".55"/><circle cx="71" cy="66" r="6" fill="#ff9fb5" opacity=".55"/><path d="M46 64h8l-4 5z" fill="#e0508c"/>'
export const SHAPES: Record<string, (c: string, d: string) => string> = {
  heart: (c, d) => `<path d="M50 88C20 65 8 48 8 32A21 21 0 0 1 50 26A21 21 0 0 1 92 32C92 48 80 65 50 88Z" fill="${c}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/><path d="M22 32a10 10 0 0 1 10-10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`,
  star: (c, d) => `<polygon points="50,8 61,38 93,38 67,57 77,88 50,69 23,88 33,57 7,38 39,38" fill="${c}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/>`,
  flower: (c, d) => `<g fill="${c}"><circle cx="50" cy="24" r="17"/><circle cx="76" cy="43" r="17"/><circle cx="66" cy="74" r="17"/><circle cx="34" cy="74" r="17"/><circle cx="24" cy="43" r="17"/></g><circle cx="50" cy="52" r="13" fill="${d}"/>`,
  bow: (c, d) => `<path d="M50 50L12 26Q4 50 12 74Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M50 50L88 26Q96 50 88 74Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M46 58L32 92L46 82Z M54 58L68 92L54 82Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><rect x="41" y="38" width="18" height="24" rx="7" fill="${d}"/>`,
  sparkle: (c, d) => `<path d="M46 8Q50 46 88 52Q50 56 46 92Q42 56 4 52Q42 46 46 8Z" fill="${c}" stroke="${d}" stroke-width="2" stroke-linejoin="round"/><path d="M82 6Q83 18 94 20Q83 22 82 34Q81 22 70 20Q81 18 82 6Z" fill="${d}"/>`,
  cloud: (c, d) => `<g fill="${c}" stroke="${d}" stroke-width="3"><circle cx="32" cy="60" r="18"/><circle cx="52" cy="46" r="24"/><circle cx="74" cy="60" r="18"/></g><rect x="30" y="52" width="46" height="27" fill="${c}"/><path d="M16 78H90" stroke="${c}" stroke-width="4"/>`,
  butterfly: (c, d) => `<g fill="${c}" stroke="${d}" stroke-width="2.5"><ellipse cx="30" cy="38" rx="22" ry="24" transform="rotate(-20 30 38)"/><ellipse cx="70" cy="38" rx="22" ry="24" transform="rotate(20 70 38)"/><ellipse cx="34" cy="68" rx="14" ry="16"/><ellipse cx="66" cy="68" rx="14" ry="16"/></g><rect x="47" y="28" width="6" height="50" rx="3" fill="${d}"/><path d="M50 30Q44 14 36 12M50 30Q56 14 64 12" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  cat: (c, d) => `<path d="M18 40L22 8L46 26Q50 25 54 26L78 8L82 40Q88 72 50 86Q12 72 18 40Z" fill="${c}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/>${face}`,
  bunny: (c, d) => `<ellipse cx="38" cy="24" rx="9" ry="22" fill="${c}" stroke="${d}" stroke-width="3"/><ellipse cx="62" cy="24" rx="9" ry="22" fill="${c}" stroke="${d}" stroke-width="3"/><ellipse cx="38" cy="26" rx="4" ry="14" fill="#ffc2d1"/><ellipse cx="62" cy="26" rx="4" ry="14" fill="#ffc2d1"/><circle cx="50" cy="62" r="27" fill="${c}" stroke="${d}" stroke-width="3"/>${face}`,
  tape: (c, d) => `<rect x="6" y="30" width="88" height="40" fill="${c}" opacity=".85"/><path d="M20 30L8 70M40 30L28 70M60 30L48 70M80 30L68 70" stroke="#fff" stroke-width="5" opacity=".5"/><path d="M6 30v40M94 30v40" stroke="${d}" stroke-width="2" stroke-dasharray="4 3" opacity=".6"/>`,
  clip: (c) => `<path d="M64 20L30 54A14 14 0 0 0 50 74L78 44A22 22 0 0 0 46 12L22 38" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  frame: (c, d) => `<rect x="8" y="8" width="84" height="84" rx="8" fill="none" stroke="${c}" stroke-width="8"/><rect x="18" y="18" width="64" height="64" rx="3" fill="none" stroke="${d}" stroke-width="2"/>`,
  arrow: (c) => `<path d="M12 70Q40 10 84 38" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M70 24L86 38L68 50" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  squiggle: (c) => `<path d="M8 50q10-24 21 0t21 0 21 0 21 0" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`,
  swirl: (c) => `<path d="M50 50m0 0a6 6 0 1 1 8 8a14 14 0 1 1-18-18a24 24 0 1 1 30 30" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
  underline: (c) => `<path d="M8 62Q30 40 50 58T92 48" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M14 74Q40 64 80 72" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,
  sun: (c) => `<circle cx="50" cy="50" r="20" fill="${c}"/><path d="M50 8V22M50 78V92M8 50H22M78 50H92M20 20L30 30M70 70L80 80M80 20L70 30M30 70L20 80" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`,
  balloon: (c, d) => `<ellipse cx="50" cy="40" rx="26" ry="32" fill="${c}" stroke="${d}" stroke-width="3"/><path d="M46 72h8l-4 7z" fill="${d}"/><path d="M50 79Q40 88 50 98" stroke="${d}" fill="none" stroke-width="2"/><path d="M34 26a18 18 0 0 1 10-10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`,
  gift: (c, d) => `<rect x="16" y="42" width="68" height="48" rx="4" fill="${c}" stroke="${d}" stroke-width="3"/><rect x="12" y="30" width="76" height="16" rx="4" fill="${c}" stroke="${d}" stroke-width="3"/><rect x="44" y="30" width="12" height="60" fill="${d}"/><path d="M50 30Q30 6 22 20Q30 34 50 30Q70 34 78 20Q70 6 50 30Z" fill="none" stroke="${d}" stroke-width="4"/>`,
  hat: (c, d) => `<path d="M50 12L84 88H16Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M36 54L64 54M28 74L72 74" stroke="#fff" stroke-width="5" opacity=".7"/><circle cx="50" cy="12" r="8" fill="${d}"/>`,
  envelope: (c, d) => `<rect x="8" y="24" width="84" height="56" rx="6" fill="${c}" stroke="${d}" stroke-width="3"/><path d="M8 28L50 58L92 28" fill="none" stroke="${d}" stroke-width="3"/><path d="M50 74C40 66 36 62 36 57A7 7 0 0 1 50 55A7 7 0 0 1 64 57C64 62 60 66 50 74Z" fill="${d}"/>`,
  plane: (c, d) => `<path d="M6 46L94 10L70 90L48 62Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M94 10L48 62L46 82L40 58Z" fill="${d}" opacity=".5"/>`,
  palm: (c, d) => `<path d="M52 94Q46 62 54 40" stroke="${d}" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="${c}"><ellipse cx="30" cy="34" rx="24" ry="8" transform="rotate(-20 30 34)"/><ellipse cx="78" cy="32" rx="24" ry="8" transform="rotate(20 78 32)"/><ellipse cx="34" cy="52" rx="22" ry="7" transform="rotate(25 34 52)"/><ellipse cx="74" cy="50" rx="22" ry="7" transform="rotate(-25 74 50)"/></g>`,
  camera: (c, d) => `<rect x="10" y="28" width="80" height="54" rx="10" fill="${c}" stroke="${d}" stroke-width="3"/><rect x="34" y="18" width="32" height="14" rx="4" fill="${c}" stroke="${d}" stroke-width="3"/><circle cx="50" cy="55" r="18" fill="#fff" stroke="${d}" stroke-width="3"/><circle cx="50" cy="55" r="10" fill="${d}"/>`,
  shell: (c, d) => `<path d="M50 88L12 40Q50 -4 88 40Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M50 88L30 24M50 88L50 14M50 88L70 24" stroke="${d}" stroke-width="2.5" fill="none"/>`,
  leaf: (c, d) => `<path d="M20 80Q10 20 80 18Q86 70 24 82Z" fill="${c}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M20 80Q48 52 74 24" stroke="${d}" stroke-width="3" fill="none"/>`,
  snow: (c) => `<path d="M50 8V92M14 29L86 71M14 71L86 29" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
}
export const STICKER_CATS: { name: string; keys: string[]; pals: string[] }[] = [
  { name: 'Hearts', keys: ['heart'], pals: ['pink', 'red', 'lav', 'peach', 'white'] },
  { name: 'Stars', keys: ['star'], pals: ['yellow', 'pink', 'lav', 'blue', 'white'] },
  { name: 'Flowers', keys: ['flower'], pals: ['pink', 'yellow', 'lav', 'peach', 'blue'] },
  { name: 'Bows', keys: ['bow'], pals: ['pink', 'lav', 'red', 'blue', 'white'] },
  { name: 'Sparkles', keys: ['sparkle'], pals: ['yellow', 'pink', 'lav', 'blue', 'white'] },
  { name: 'Clouds', keys: ['cloud'], pals: ['white', 'blue', 'pink', 'lav'] },
  { name: 'Butterflies', keys: ['butterfly'], pals: ['pink', 'blue', 'lav', 'yellow'] },
  { name: 'Cute animals', keys: ['cat', 'bunny'], pals: ['white', 'peach', 'pink', 'kraft'] },
  { name: 'Tape', keys: ['tape'], pals: ['pink', 'yellow', 'blue', 'mint', 'lav', 'kraft'] },
  { name: 'Paper clips', keys: ['clip'], pals: ['red', 'blue', 'black', 'lav'] },
  { name: 'Frames', keys: ['frame'], pals: ['pink', 'lav', 'kraft', 'white'] },
  { name: 'Arrows', keys: ['arrow'], pals: ['black', 'pink', 'blue', 'red'] },
  { name: 'Doodles', keys: ['squiggle', 'swirl'], pals: ['pink', 'lav', 'blue', 'yellow'] },
  { name: 'Hand-drawn', keys: ['underline', 'star', 'heart'], pals: ['black', 'red', 'blue'] },
  { name: 'Seasonal', keys: ['leaf', 'snow', 'sun'], pals: ['peach', 'red', 'blue', 'yellow', 'mint'] },
  { name: 'Birthday', keys: ['balloon', 'gift', 'hat'], pals: ['pink', 'blue', 'yellow', 'lav'] },
  { name: 'Love', keys: ['envelope', 'heart', 'bow'], pals: ['red', 'pink', 'white'] },
  { name: 'Travel', keys: ['plane', 'palm', 'camera', 'shell', 'sun'], pals: ['blue', 'mint', 'yellow', 'peach'] },
]
export const stickerSvg = (key: string, pal: string) => {
  const [c, d] = PAL[pal] || PAL.pink
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">${(SHAPES[key] || SHAPES.heart)(c, d)}</svg>`
}
export const stickerInner = (svg: string) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
export const STICKERS = STICKER_CATS.map((cat) => ({
  name: cat.name,
  items: cat.keys.flatMap((k) => cat.pals.map((p) => ({ id: `${k}-${p}`, key: k, pal: p, svg: stickerSvg(k, p) }))),
}))
