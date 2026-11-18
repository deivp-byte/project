/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#F8F7F4',
          surface: '#FFFFFF',
          elevated: '#F1EFEB',
          border: '#E5E1D8',
          text: '#1C1B1A',
          muted: '#716E68',
        },
        cinema: {
          DEFAULT: '#07080B',
          surface: '#0F121A',
          elevated: '#171B26',
          border: 'rgba(255, 255, 255, 0.08)',
          text: '#F5F5F7',
          muted: '#86868B',
          amber: '#F5A623',
          crimson: '#E5484D',
          emerald: '#10B981',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['Syne', 'Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'glow-amber': '0 0 25px -4px rgba(245, 166, 35, 0.45)',
        'glow-crimson': '0 0 25px -4px rgba(229, 72, 77, 0.45)',
        'editorial': '0 10px 30px -10px rgba(0, 0, 0, 0.06), 0 4px 6px -2px rgba(0, 0, 0, 0.03)',
        'editorial-hover': '0 20px 40px -15px rgba(0, 0, 0, 0.12)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.5)',
        'glass-light': '0 8px 32px 0 rgba(0, 0, 0, 0.05)',
      },
      keyframes: {
        projectorBeam: {
          '0%, 100%': { opacity: '0.85', transform: 'scaleX(1)' },
          '50%': { opacity: '0.65', transform: 'scaleX(0.98)' },
        },
        filmGrain: {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '20%': { transform: 'translate(-1px, 1px)' },
          '40%': { transform: 'translate(1px, -1px)' },
          '60%': { transform: 'translate(-1px, -1px)' },
          '80%': { transform: 'translate(1px, 1px)' },
        }
      },
      animation: {
        'beam': 'projectorBeam 3s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
