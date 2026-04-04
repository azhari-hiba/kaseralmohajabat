/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
      primary: '#A48D78',
      primaryDark: '#8f7763',
      secondary: '#CBB9A4',
      cream: '#E6DAC8',
      softBg: '#F4F1EA',
      surface: '#FAF9F6',
      textSoft: '#7d6d5f',
    }
    },
    
  },
  plugins: [],
}