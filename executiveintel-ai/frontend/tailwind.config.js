/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ExecutiveIntel Exclusive Luxury Palette
        mulberry: {
          DEFAULT: '#442B42',
          deep: '#442B42',
          muted: '#654760',
          aubergine: '#352334',
        },
        champagne: {
          DEFAULT: '#EDE1D2',
          sand: '#EDE1D2',
          light: '#F8F4EE',
        },
        almond: {
          DEFAULT: '#F5EBE0',
          soft: '#F5EBE0',
        },
        lavender: {
          DEFAULT: '#E7DCE9',
          dusty: '#E7DCE9',
          soft: '#F2ECF3',
        },
        eucalyptus: {
          DEFAULT: '#285C56',
          deep: '#285C56',
          sage: '#D6E2D8',
          light: '#3C7972',
        },
        copper: {
          DEFAULT: '#BC6E58',
          burnt: '#BC6E58',
          accent: '#D0826C',
        },
        taupe: {
          warm: '#A69487',
        },
        rose: {
          muted: '#C8A8B7',
        },
        gold: {
          antique: '#C6A779',
        }
      },
      fontFamily: {
        heading: ['Space Grotesk', 'Manrope', 'sans-serif'],
        body: ['Plus Jakarta Sans', 'sans-serif'],
        editorial: ['Playfair Display', 'serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'subtle-mulberry': '0 8px 30px rgba(68, 43, 66, 0.08)',
        'nav-floating': '0 20px 40px rgba(53, 35, 52, 0.18)',
        'card-elevated': '0 10px 25px -5px rgba(68, 43, 66, 0.05), 0 8px 10px -6px rgba(68, 43, 66, 0.03)',
      }
    },
  },
  plugins: [],
}
