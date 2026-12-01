/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/index.html"],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#002446',
          navyDark: '#00162B',
          blue: '#005CFC',
          lightBlue: '#F1F5F9',
          accent: '#38BDF8',
          slate: '#475569',
          whitePure: '#FFFFFF',
          grayLight: '#F8FAFC',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Plus Jakarta Sans', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(56, 189, 248, 0.45)',
      },
    }
  },
  plugins: []
}