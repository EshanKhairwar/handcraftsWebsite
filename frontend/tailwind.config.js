/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF6EE',
        charcoal: '#2C2621',
        terracotta: '#E06A3F',
        'terracotta-dark': '#C9562C',
        'soft-blue': '#83A6B4',
        'warm-yellow': '#F0B035',
        sand: '#EDE5D8',
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
};