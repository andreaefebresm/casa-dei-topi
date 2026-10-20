<template>
  <div class="min-h-screen app-bg text-ink font-sans pb-40">
    <div class="max-w-md mx-auto px-4 pt-6 flex flex-col gap-3">
      <h1 class="font-display text-3xl px-1 mb-2">Altro</h1>

      <NuxtLink v-for="v in voci" :key="v.to" :to="v.to"
        class="bg-card rounded-[28px] shadow-float px-5 py-4 flex items-center gap-4">
        <div class="flex-1 min-w-0">
          <div class="font-display text-xl">{{ v.titolo }}</div>
          <div class="text-mute text-sm">{{ v.descrizione }}</div>
        </div>
        <span class="h-9 w-9 rounded-full bg-paper flex items-center justify-center text-mute shrink-0">→</span>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const voci = [
  { to: '/report', titolo: 'Report', descrizione: 'Entrate, uscite e categorie nel tempo' },
  { to: '/saldo', titolo: 'Saldo', descrizione: 'Chi deve cosa e i pagamenti registrati' },
  { to: '/impostazioni', titolo: 'Impostazioni', descrizione: 'Profilo, divisione, aspetto' }
]
</script>
