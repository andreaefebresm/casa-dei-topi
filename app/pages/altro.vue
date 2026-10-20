<template>
  <div class="min-h-screen app-bg text-ink font-sans pb-40">
    <div class="flex flex-col gap-[3px] px-2 pt-4">
      <div class="pb-6">
        <h1 class="font-display text-[32px] leading-none">Altro</h1>
      </div>

      <NuxtLink v-for="v in voci" :key="v.to" :to="v.to"
        class="bg-card rounded-[28px] px-5 py-5 flex items-center gap-4">
        <div class="flex-1 min-w-0">
          <div class="font-label text-[13px] uppercase tracking-[0.04em]">{{ v.titolo }}</div>
          <div class="text-mute text-[14px] mt-2">{{ v.descrizione }}</div>
        </div>
        <span class="h-10 w-10 rounded-full bg-paper flex items-center justify-center shrink-0" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </span>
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
