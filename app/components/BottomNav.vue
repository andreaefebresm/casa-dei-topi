<template>
  <nav class="fixed left-1/2 -translate-x-1/2 w-full max-w-[480px] px-2 z-50 flex gap-[3px]"
    style="bottom: max(12px, env(safe-area-inset-bottom))" aria-label="Navigazione principale">
    <template v-for="v in voci" :key="v.to">
      <NuxtLink v-if="v.to === '/aggiungi'" to="/aggiungi" aria-label="Aggiungi"
        class="h-[60px] rounded-full flex-[1.3] flex items-center justify-center bg-primary text-primary-fg">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="10" y="3" width="4" height="18" rx="2"/><rect x="3" y="10" width="18" height="4" rx="2"/></svg>
      </NuxtLink>
      <NuxtLink v-else :to="v.to" :aria-label="v.nome" :aria-current="attiva(v.to) ? 'page' : undefined"
        class="h-[60px] rounded-full flex items-center justify-center gap-2 transition-all min-w-0"
        :style="{ flex: attiva(v.to) ? '2.4 1 0%' : '1 1 0%' }"
        :class="attiva(v.to) ? 'bg-acc-lime text-on-acc' : 'bg-primary text-primary-fg'">
        <!-- io: una persona -->
        <svg v-if="v.to === '/'" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="7.5" r="4.5"/><path d="M3.5 21a8.5 8.5 0 0 1 17 0z"/></svg>
        <!-- movimenti: pillole a lista -->
        <svg v-else-if="v.to === '/transazioni'" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="2.5" y="4" width="19" height="4.2" rx="2.1"/><rect x="2.5" y="9.9" width="14" height="4.2" rx="2.1"/><rect x="2.5" y="15.8" width="9" height="4.2" rx="2.1"/></svg>
        <!-- risparmio: una moneta con la fessura -->
        <svg v-else-if="v.to === '/risparmio'" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="8" fill="currentColor"/><rect x="8" y="2" width="8" height="3" rx="1.5" fill="currentColor"/></svg>
        <!-- noi: due cerchi -->
        <svg v-else width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.5" cy="12" r="6.5" fill="currentColor"/><circle cx="15.5" cy="12" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>
        <span v-if="attiva(v.to)" class="text-[14px] font-medium truncate">{{ v.nome }}</span>
      </NuxtLink>
    </template>
  </nav>
</template>

<script setup lang="ts">
const route = useRoute()
const voci = [
  { to: '/', nome: 'Io' },
  { to: '/transazioni', nome: 'Movimenti' },
  { to: '/aggiungi', nome: 'Aggiungi' },
  { to: '/risparmio', nome: 'Risparmio' },
  { to: '/noi', nome: 'Noi' }
]
// Andamento (i grafici) appartiene a Movimenti
const attiva = (to: string) =>
  to === '/' ? route.path === '/'
    : to === '/transazioni' ? route.path.startsWith('/transazioni') || route.path.startsWith('/report')
      : route.path.startsWith(to)
</script>
