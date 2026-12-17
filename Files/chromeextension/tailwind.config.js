/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./popup.html', './sidepanel.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'sans-serif',
        ],
      },
      colors: {
        brand: {
          50: '#f3f2ff',
          100: '#e9e6ff',
          200: '#d5d0ff',
          300: '#b6acff',
          400: '#9081ff',
          500: '#6c5cf5',
          600: '#5940e8',
          700: '#4a31cc',
          800: '#3d2aa5',
          900: '#342783',
        },
        surface: {
          DEFAULT: '#ffffff',
          subtle: '#fafafa',
          muted: '#f4f4f5',
          dark: '#18181b',
          'dark-subtle': '#1f1f23',
          'dark-muted': '#27272a',
        },
        priority: {
          p1: '#e8453c',
          p2: '#f2994a',
          p3: '#4573fa',
          p4: '#a5a5a5',
        },
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.06)',
        'soft-dark': '0 1px 2px rgba(0,0,0,0.2), 0 4px 16px rgba(0,0,0,0.35)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: 0, transform: 'translateY(4px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        'pop': {
          '0%': { transform: 'scale(0.9)', opacity: 0 },
          '100%': { transform: 'scale(1)', opacity: 1 },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.15s ease-out',
        'pop': 'pop 0.12s ease-out',
      },
    },
  },
  plugins: [],
};
