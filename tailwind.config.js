/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0f1222',
        panel: '#171a2e',
        panel2: '#1e2238',
        line: '#2a2f4a',
        accent: '#8b7cf6',
        accent2: '#34d399',
        danger: '#f87171',
        warn: '#fbbf24',
      },
    },
  },
  plugins: [],
}
