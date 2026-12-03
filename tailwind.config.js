/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#fffaf3', blush: '#ffd9e8', blushDeep: '#ff9ec4', lavender: '#e6dcff',
        lavDeep: '#8b6bd6', sky: '#d8ecff', butter: '#fff1b8', ink: '#3b3250', mute: '#8a809c',
      },
      fontFamily: { display: ['Fredoka', 'Quicksand', 'sans-serif'], sans: ['Quicksand', 'system-ui', 'sans-serif'], script: ['Pacifico', 'cursive'] },
      boxShadow: { soft: '0 10px 30px -12px rgba(120,90,170,.35)', pop: '0 4px 0 0 rgba(139,107,214,.35)' },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0) rotate(var(--r,0deg))' }, '50%': { transform: 'translateY(-14px) rotate(var(--r,0deg))' } },
        wiggle: { '0%,100%': { transform: 'rotate(-6deg)' }, '50%': { transform: 'rotate(6deg)' } },
        pop: { '0%': { transform: 'scale(.92)', opacity: 0 }, '100%': { transform: 'scale(1)', opacity: 1 } },
      },
      animation: { float: 'float 6s ease-in-out infinite', wiggle: 'wiggle 2.4s ease-in-out infinite', pop: 'pop .18s ease-out' },
    },
  },
  plugins: [],
}
