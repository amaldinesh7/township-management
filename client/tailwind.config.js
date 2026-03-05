/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Barlow"', 'sans-serif'],
      },
      colors: {
        ink: {
          950: '#0f1a1c',
          900: '#142025',
          800: '#1d2d32',
          700: '#2b3b3f',
        },
        paper: {
          50: '#faf7f2',
          100: '#f4efe6',
          200: '#ede6d8',
        },
        civic: {
          500: '#3a6d62',
          600: '#2e5b51',
          700: '#244a42',
        },
        signal: {
          500: '#f59e0b',
          600: '#d97706',
        },
        clay: {
          500: '#c26f5a',
          600: '#a55947',
        },
      },
      boxShadow: {
        soft: '0 10px 40px rgba(21, 31, 36, 0.12)',
        frame: '0 0 0 1px rgba(20, 32, 37, 0.08)',
      },
    },
  },
  plugins: [],
};
