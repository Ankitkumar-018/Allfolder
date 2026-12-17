/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter Variable', 'Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono Variable', 'JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        // Softer than pure white: large panels stay easy on the eyes in the light theme.
        white: '#fafbfd',
        // A calmer, slightly blue-grey neutral scale (replaces Tailwind's default slate).
        slate: {
          50: '#eff2f8', 100: '#e5e9f2', 200: '#d5dbe8', 300: '#b6c0d4', 400: '#8995ad',
          500: '#667392', 600: '#4e5a76', 700: '#39435b', 800: '#272f44', 900: '#171d2f', 950: '#0e1220',
        },
        // Deep midnight surfaces for the dark theme.
        ink: { 950: '#0b0f1a', 900: '#101625', 850: '#151c2e', 800: '#1c2538', 700: '#29344f', 600: '#3a4766' },
      },
      boxShadow: {
        soft: '0 1px 2px rgb(15 23 42 / 0.04), 0 8px 24px -12px rgb(15 23 42 / 0.12)',
        glow: '0 0 0 1px rgb(129 140 248 / 0.25), 0 10px 40px -10px rgb(99 102 241 / 0.45)',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translate3d(0,0,0) scale(1)' }, '50%': { transform: 'translate3d(0,-18px,0) scale(1.06)' } },
        drift: { '0%,100%': { transform: 'translate3d(0,0,0)' }, '50%': { transform: 'translate3d(24px,12px,0)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        flicker: { '0%,100%': { transform: 'scale(1) rotate(-2deg)' }, '50%': { transform: 'scale(1.12) rotate(2deg)' } },
        pop: { '0%': { transform: 'scale(0.6)', opacity: '0' }, '60%': { transform: 'scale(1.15)', opacity: '1' }, '100%': { transform: 'scale(1)' } },
      },
      animation: {
        float: 'float 9s ease-in-out infinite',
        drift: 'drift 14s ease-in-out infinite',
        shimmer: 'shimmer 3.2s linear infinite',
        flicker: 'flicker 1.6s ease-in-out infinite',
        pop: 'pop 0.45s cubic-bezier(.2,.9,.3,1.3) both',
      },
    },
  },
  plugins: [],
};
