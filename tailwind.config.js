/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/main.js',
    './src/diagrams.js',
    './src/{cosmos,ui,i18n,audio,data}/**/*.{js,json}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Questrial', 'Noto Sans Tagalog', 'system-ui', 'sans-serif'],
        sans: ['Open Sans', 'Noto Sans Tagalog', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#1b1912',
        paper: '#f4ecd9',
        paper2: '#fbf6e9',
        sand: '#d9ccaa',
        leaf: '#9ab65a',
        leafhi: '#b2cc74',
        leafdeep: '#55702a',
        iris: '#a98bdc',
        irishi: '#bba2e8',
        irisdeep: '#5d3fa3',
        kintsugi: '#C8A24A',
        molten: '#FFE885',
        void: '#161926',
      },
    },
  },
  plugins: [],
};
