<template>
  <div class="min-h-screen bg-zinc-950 text-white pb-24">
    <div class="max-w-md mx-auto p-4 flex flex-col gap-3">
      <h1 class="text-xl font-semibold mb-2">Altro</h1>
      <NuxtLink v-for="l in links" :key="l.to" :to="l.to"
        class="bg-zinc-900 rounded-2xl p-4 flex items-center gap-3">
        <span class="text-xl">{{ l.icona }}</span>
        <span class="flex-1">{{ l.nome }}</span>
        <span class="text-zinc-600">›</span>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
const links = [
  { to: '/report', icona: '📊', nome: 'Report' },
  { to: '/saldo', icona: '⚖️', nome: 'Saldo e regolamenti' },
  { to: '/impostazioni', icona: '⚙️', nome: 'Impostazioni' }
]
</script>
