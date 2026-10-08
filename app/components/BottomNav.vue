<template>
  <nav class="fixed bottom-0 left-0 right-0 bg-zinc-950 border-t border-zinc-800 flex items-center h-16 pb-safe">
    <NuxtLink v-for="v in voci" :key="v.to" :to="v.to"
      class="flex-1 flex flex-col items-center justify-center gap-1 text-xs font-medium"
      :class="attiva(v) ? 'text-white' : 'text-zinc-600'">
      <span class="text-xl">{{ v.icona }}</span>
      {{ v.nome }}
    </NuxtLink>

    <NuxtLink to="/aggiungi" class="flex-1 flex flex-col items-center justify-center" aria-label="Aggiungi">
      <span class="w-10 h-10 bg-white rounded-full flex items-center justify-center text-zinc-950 text-xl font-bold">+</span>
    </NuxtLink>

    <NuxtLink v-for="v in voci2" :key="v.to" :to="v.to"
      class="flex-1 flex flex-col items-center justify-center gap-1 text-xs font-medium"
      :class="attiva(v) ? 'text-white' : 'text-zinc-600'">
      <span class="text-xl">{{ v.icona }}</span>
      {{ v.nome }}
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
const route = useRoute()

interface Voce { to: string; nome: string; icona: string; anche?: string[] }
const voci: Voce[] = [
  { to: '/', nome: 'Home', icona: '🏠' },
  { to: '/transazioni', nome: 'Transazioni', icona: '🧾' }
]
const voci2: Voce[] = [
  { to: '/budget', nome: 'Budget', icona: '🎯' },
  { to: '/altro', nome: 'Altro', icona: '☰', anche: ['/report', '/saldo', '/impostazioni'] }
]

const attiva = (v: Voce) =>
  v.to === '/' ? route.path === '/' : [v.to, ...(v.anche ?? [])].some(p => route.path.startsWith(p))
</script>
