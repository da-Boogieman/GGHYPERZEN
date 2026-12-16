/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        zen: {
          50: '#f0fdfa',
          300: '#5eead4',
          500: '#14b8a6',
          700: '#0f766e',
          900: '#134e4a',
          950: '#042f2e'
        }
      }
    }
  },
  plugins: []
};
