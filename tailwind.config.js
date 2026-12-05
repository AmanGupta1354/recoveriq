/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050814',
          900: '#070B19',
          800: '#0F172A',
          700: '#16203C',
        },
        indigo: {
          950: '#12103A',
          900: '#1E1B4B',
        },
        teal: {
          400: '#2DD4BF',
          500: '#14B8A6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        glass: '20px',
      },
    },
  },
  plugins: [],
};
