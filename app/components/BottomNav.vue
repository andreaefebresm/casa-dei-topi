<template>
  <nav class="fixed left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[358px] h-16 rounded-full bg-nav/95 backdrop-blur shadow-nav flex items-center justify-between px-2 z-50"
    style="bottom: max(1rem, env(safe-area-inset-bottom))">
    <NuxtLink v-for="v in sinistra" :key="v.to" :to="v.to" :aria-label="v.nome"
      class="w-12 h-12 rounded-full flex items-center justify-center"
      :class="attiva(v) ? 'bg-navfg text-nav' : 'text-navfg/60'">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
        stroke-linecap="round" stroke-linejoin="round" v-html="v.svg" />
    </NuxtLink>

    <NuxtLink to="/aggiungi" aria-label="Aggiungi"
      class="w-12 h-12 rounded-full flex items-center justify-center text-solid text-2xl leading-none plus-grad">+</NuxtLink>

    <NuxtLink v-for="v in destra" :key="v.to" :to="v.to" :aria-label="v.nome"
      class="w-12 h-12 rounded-full flex items-center justify-center"
      :class="attiva(v) ? 'bg-navfg text-nav' : 'text-navfg/60'">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
        stroke-linecap="round" stroke-linejoin="round" v-html="v.svg" />
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
const route = useRoute()

interface Voce { to: string; nome: string; svg: string; anche?: string[] }
const sinistra: Voce[] = [
  { to: '/', nome: 'Home', svg: '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>' },
  { to: '/transazioni', nome: 'Movimenti', svg: '<path d="M5 6h14M5 12h14M5 18h9"/>' }
]
const destra: Voce[] = [
  { to: '/budget', nome: 'Budget', svg: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>' },
  { to: '/altro', nome: 'Altro', svg: '<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>',
    anche: ['/report', '/saldo', '/impostazioni'] }
]

const attiva = (v: Voce) =>
  v.to === '/' ? route.path === '/' : [v.to, ...(v.anche ?? [])].some(p => route.path.startsWith(p))
</script>
