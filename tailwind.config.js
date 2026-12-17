/** @type {import('tailwindcss').Config} */
export default {
  content: [],
  theme: {
    extend: {
      colors: {
        // ---- token di ruolo (usa questi nelle pagine nuove) ----
        background: 'rgb(var(--background) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        'surface-muted': 'rgb(var(--surface-muted) / <alpha-value>)',
        border: 'rgb(var(--border) / <alpha-value>)',
        fg: 'rgb(var(--fg) / <alpha-value>)',
        'fg-muted': 'rgb(var(--fg-muted) / <alpha-value>)',
        primary: 'rgb(var(--primary) / <alpha-value>)',
        'primary-fg': 'rgb(var(--primary-fg) / <alpha-value>)',
        secondary: 'rgb(var(--secondary) / <alpha-value>)',
        'secondary-fg': 'rgb(var(--secondary-fg) / <alpha-value>)',
        success: 'rgb(var(--success) / <alpha-value>)',
        warning: 'rgb(var(--warning) / <alpha-value>)',
        danger: 'rgb(var(--danger) / <alpha-value>)',
        'acc-lime': 'rgb(var(--acc-lime) / <alpha-value>)',
        'acc-sage': 'rgb(var(--acc-sage) / <alpha-value>)',
        'acc-lilac': 'rgb(var(--acc-lilac) / <alpha-value>)',
        'acc-sand': 'rgb(var(--acc-sand) / <alpha-value>)',
        'on-acc': 'rgb(var(--on-acc) / <alpha-value>)',

        // ---- alias dei vecchi nomi (da eliminare man mano) ----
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
        privata: 'rgb(var(--privata) / <alpha-value>)',
        giallo: 'rgb(var(--giallo) / <alpha-value>)',
        avatar: 'rgb(var(--avatar) / <alpha-value>)',
        io: 'rgb(var(--io) / <alpha-value>)',
        partner: 'rgb(var(--partner) / <alpha-value>)',
        cat1: 'rgb(var(--cat1) / <alpha-value>)',
        cat2: 'rgb(var(--cat2) / <alpha-value>)',
        cat3: 'rgb(var(--cat3) / <alpha-value>)',
        cat4: 'rgb(var(--cat4) / <alpha-value>)',
        cat5: 'rgb(var(--cat5) / <alpha-value>)'
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        label: ['var(--font-label)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif']
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(var(--shadow) / .06), 0 1px 3px 0 rgb(var(--shadow) / .04)',
        float: '0 10px 30px -12px rgb(var(--shadow) / .28), 0 2px 6px -2px rgb(var(--shadow) / .12)',
        nav: '0 14px 34px -10px rgb(var(--shadow) / .45)'
      }
    },
  },
  plugins: [],
}
