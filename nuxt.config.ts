export default defineNuxtConfig({
  ssr: false,
  modules: ['@nuxtjs/supabase', '@nuxtjs/tailwindcss', '@vite-pwa/nuxt'],
  supabase: {
    redirect: false,
    types: '@/types/database.types.ts'
  },
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Casa dei Topi',
      short_name: 'Topi',
      lang: 'it',
      display: 'standalone',
      orientation: 'portrait',
      start_url: '/',
      scope: '/',
      background_color: '#ffffff',
      theme_color: '#ffffff',
      icons: [
        { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        { src: '/maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
      ]
    },
    workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
      globPatterns: ['**/*.{js,css,html,woff,woff2,png,svg,ico}']
    },
    devOptions: { enabled: false }
  },

  app: {
    head: {
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#fafafa', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#09090b', media: '(prefers-color-scheme: dark)' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-title', content: 'Topi' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' }
      ],
      link: [{ rel: 'apple-touch-icon', href: '/apple-touch-icon-180x180.png' }],
      script: [{
        innerHTML: "try{var p=localStorage.getItem('tema');var d=p==='dark'||(p!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light'}catch(e){}",
        tagPosition: 'head',
        tagPriority: 'critical'
      }]
    }
  }
})
