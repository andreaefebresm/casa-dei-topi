/** @type {import('tailwindcss').Config} */
export default {
  content: [],
  theme: {
    extend: {
      colors: {
        paper: 'rgb(var(--paper) / <alpha-value>)',
        card: 'rgb(var(--card) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        mute: 'rgb(var(--mute) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        nav: 'rgb(var(--nav) / <alpha-value>)',
        navfg: 'rgb(var(--navfg) / <alpha-value>)',
        solid: 'rgb(var(--solid) / <alpha-value>)',
        sand: 'rgb(var(--sand) / <alpha-value>)',
        over: 'rgb(var(--over) / <alpha-value>)',
        entrate: 'rgb(var(--entrate) / <alpha-value>)',
        uscite: 'rgb(var(--uscite) / <alpha-value>)',
        condivisa: 'rgb(var(--condivisa) / <alpha-value>)',
        privata: 'rgb(var(--privata) / <alpha-value>)'
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        label: ['var(--font-label)', 'ui-monospace', 'monospace'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        float: '0 10px 30px -12px rgb(var(--shadow) / .28), 0 2px 6px -2px rgb(var(--shadow) / .12)',
        nav: '0 14px 34px -10px rgb(var(--shadow) / .55)'
      }
    },
  },
  plugins: [],
}
