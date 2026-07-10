/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#151515',
        paper: '#fff9ec',
        maize: '#ffd768',
        lime: '#9bd64f',
        tomato: '#ef4e4e',
        cobalt: '#075aa9',
      },
      fontFamily: {
        sans: ['Geist Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        hard: '8px 8px 0 #151515',
        'hard-sm': '4px 4px 0 #151515',
      },
    },
  },
  plugins: [],
};
