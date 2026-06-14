export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'lab-dark': '#1A1A2E',
        'lab-mid': '#16213E',
        'lab-blue': '#0F3460',
        'lab-accent': '#E94560',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
      }
    },
  },
  plugins: [],
}