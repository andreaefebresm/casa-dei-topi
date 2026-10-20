<template>
  <nav class="fixed left-1/2 -translate-x-1/2 w-full max-w-[480px] px-2 z-50 flex gap-[3px]"
    style="bottom: max(12px, env(safe-area-inset-bottom))" aria-label="Navigazione principale">

    <NuxtLink v-for="v in sinistra" :key="v.to" :to="v.to" :aria-label="v.nome"
      :aria-current="attiva(v) ? 'page' : undefined"
      class="h-[60px] flex-1 rounded-[24px] flex items-center justify-center text-navfg"
      :class="attiva(v) ? 'bg-over' : 'bg-nav'">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" v-html="v.svg" />
    </NuxtLink>

    <NuxtLink to="/aggiungi" aria-label="Aggiungi"
      class="h-[60px] flex-[2.45] rounded-[24px] flex items-center justify-center text-navfg bg-nav">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"
        stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
    </NuxtLink>

    <NuxtLink v-for="v in destra" :key="v.to" :to="v.to" :aria-label="v.nome"
      :aria-current="attiva(v) ? 'page' : undefined"
      class="h-[60px] flex-1 rounded-[24px] flex items-center justify-center text-navfg"
      :class="attiva(v) ? 'bg-over' : 'bg-nav'">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" v-html="v.svg" />
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
const route = useRoute()

interface Voce { to: string; nome: string; svg: string; anche?: string[] }

const sinistra: Voce[] = [
  {
    to: '/', nome: 'Home',
    svg: '<path d="M4.5 11 12 4.5l7.5 6.5v8.5h-15z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'
  },
  {
    to: '/transazioni', nome: 'Movimenti',
    svg: '<path d="M16.5 6.5H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
  }
]

const destra: Voce[] = [
  {
    to: '/budget', nome: 'Budget',
    svg: '<mask id="nav-budget"><rect width="24" height="24" fill="#fff"/><circle cx="12" cy="12" r="2.8" fill="#000"/></mask>'
      + '<rect x="5.2" y="5.2" width="13.6" height="13.6" rx="3.4" transform="rotate(45 12 12)" mask="url(#nav-budget)"/>'
  },
  {
    to: '/altro', nome: 'Altro',
    svg: '<circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="2.3"/><circle cx="18.5" cy="12" r="1.9"/>',
    anche: ['/report', '/saldo', '/impostazioni']
  }
]

const attiva = (v: Voce) =>
  v.to === '/' ? route.path === '/' : [v.to, ...(v.anche ?? [])].some(p => route.path.startsWith(p))
</script>
