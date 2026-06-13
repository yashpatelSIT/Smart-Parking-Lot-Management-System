/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#090d16',
        darkCard: '#131c2e',
        darkBorder: '#1f2d47',
        accentBlue: '#3b82f6',
        accentIndigo: '#6366f1',
      }
    },
  },
  plugins: [],
}
