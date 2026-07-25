/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        flipkartBlue: '#2874f0',
        flipkartYellow: '#ffe11b',
        darkBg: '#121212',
        darkSurface: '#1e1e1e',
      }
    },
  },
  plugins: [],
}
