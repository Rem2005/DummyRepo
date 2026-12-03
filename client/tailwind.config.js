/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#6D28D9', light: '#7C3AED', dark: '#5B21B6' },
        aqua: '#0891B2',
        pinkline: '#DB2777',
        surface: '#F8FAFC',
        card: '#FFFFFF',
        edge: '#E2E8F0',
        ink: '#0F172A',
        route: { DEFAULT: '#10B981', dark: '#059669' },
      },
    },
  },
  plugins: [],
};
