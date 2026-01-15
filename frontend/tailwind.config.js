/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'retro-red': '#FF4444',
        'retro-yellow': '#FFD700',
        'retro-green': '#00FF00',
      },
      fontFamily: {
        'retro': ['Courier New', 'monospace'],
      },
    },
  },
  plugins: [],
}
