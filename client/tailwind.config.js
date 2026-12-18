/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        form: {
          black: '#080809',
          charcoal: '#111113',
          dark: '#17171a',
          surface: '#1e1e24',
          border: '#2a2a30',
          muted: '#8b8b94',
          sand: '#dcd6ca',
          bone: '#f4f1ea',
          cream: '#faf8f5',
          copper: '#c85a2b',
          saffron: '#d96b27',
          gold: '#c29b38',
        },
      },
      fontFamily: {
        heading: ['"Syne"', 'sans-serif'],
        serif: ['"Cinzel"', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      letterSpacing: {
        widest: '.2em',
        ultra: '.3em',
      },
      boxShadow: {
        'subtle': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        'elevated': '0 10px 30px -4px rgba(0, 0, 0, 0.1)',
        'dark-card': '0 8px 30px rgba(0, 0, 0, 0.4)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        marquee: 'marquee 30s linear infinite',
      },
    },
  },
  plugins: [],
};
