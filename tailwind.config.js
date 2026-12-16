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
        display: ['Plus Jakarta Sans', 'Noto Sans Tagalog', 'system-ui', 'sans-serif'],
        sans: ['Open Sans', 'Noto Sans Tagalog', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: '#1E1B18',
        inkmuted: '#4A443B',
        paper: '#F4ECD9',
        paper2: '#FBF6E9',
        sand: '#D9CCAA',
        leaf: '#9AB65A',
        leafhi: '#B2CC74',
        leafdeep: '#3D521B',
        iris: '#A98BDC',
        irishi: '#BBA2E8',
        irisdeep: '#4D318E',
        kintsugi: '#C8A24A',
        kintsugiink: '#785A12',
        molten: '#FFE885',
        void: '#161926',
      },
    },
  },
  plugins: [],
};
