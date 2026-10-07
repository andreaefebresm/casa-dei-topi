export default defineNuxtConfig({
  modules: ['@nuxtjs/supabase', '@nuxtjs/tailwindcss'],
  supabase: {
    redirect: false,
    types: '@/types/database.types.ts'
  },
  devtools: { enabled: true }
})
