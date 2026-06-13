/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0f1c',
        card: 'rgba(17, 25, 40, 0.75)',
        primary: '#0ea5e9',
        neon: '#38bdf8',
        danger: '#ef4444',
        safe: '#22c55e',
        warning: '#eab308'
      },
      boxShadow: {
        'glass': '0 4px 30px rgba(0, 0, 0, 0.1)',
        'neon': '0 0 10px rgba(56, 189, 248, 0.5), 0 0 20px rgba(56, 189, 248, 0.3)',
      },
    },
  },
  plugins: [],
}
