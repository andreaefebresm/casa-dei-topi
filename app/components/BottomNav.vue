<template>
  <nav class="fixed left-1/2 -translate-x-1/2 w-full max-w-[480px] px-2 z-50 flex gap-[3px]"
    style="bottom: max(12px, env(safe-area-inset-bottom))" aria-label="Navigazione principale">

    <NuxtLink to="/" aria-label="Home" :aria-current="attiva('/') ? 'page' : undefined"
      class="h-[60px] rounded-full flex items-center justify-center gap-2 transition-all"
      :style="{ flex: attiva('/') ? '2.2 1 0%' : '1 1 0%' }"
      :class="attiva('/') ? 'bg-acc-lime text-on-acc' : 'bg-primary text-primary-fg'">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5 21.5 10v10.5a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1V10z"/></svg><span v-if="attiva('/')" class="text-[14px] font-medium">Home</span>
    </NuxtLink>

    <NuxtLink to="/transazioni" aria-label="Movimenti" :aria-current="attiva('/transazioni') ? 'page' : undefined"
      class="h-[60px] rounded-full flex items-center justify-center gap-2 transition-all"
      :style="{ flex: attiva('/transazioni') ? '2.2 1 0%' : '1 1 0%' }"
      :class="attiva('/transazioni') ? 'bg-acc-lime text-on-acc' : 'bg-primary text-primary-fg'">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="2.5" y="4" width="19" height="4.2" rx="2.1"/><rect x="2.5" y="9.9" width="14" height="4.2" rx="2.1"/><rect x="2.5" y="15.8" width="9" height="4.2" rx="2.1"/></svg><span v-if="attiva('/transazioni')" class="text-[14px] font-medium">Movimenti</span>
    </NuxtLink>

    <NuxtLink to="/aggiungi" aria-label="Aggiungi"
      class="h-[60px] rounded-full flex-[1.6] flex items-center justify-center bg-primary text-primary-fg">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="10" y="3" width="4" height="18" rx="2"/><rect x="3" y="10" width="18" height="4" rx="2"/></svg>
    </NuxtLink>

    <NuxtLink to="/report" aria-label="Report" :aria-current="attiva('/report') ? 'page' : undefined"
      class="h-[60px] rounded-full flex items-center justify-center gap-2 transition-all"
      :style="{ flex: attiva('/report') ? '2.2 1 0%' : '1 1 0%' }"
      :class="attiva('/report') ? 'bg-acc-lime text-on-acc' : 'bg-primary text-primary-fg'">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="11" width="5" height="10" rx="2.5"/><rect x="9.5" y="3" width="5" height="18" rx="2.5"/><rect x="16" y="7.5" width="5" height="13.5" rx="2.5"/></svg><span v-if="attiva('/report')" class="text-[14px] font-medium">Report</span>
    </NuxtLink>

    <NuxtLink to="/saldo" aria-label="Saldo" :aria-current="attiva('/saldo') ? 'page' : undefined"
      class="h-[60px] rounded-full flex items-center justify-center gap-2 transition-all"
      :style="{ flex: attiva('/saldo') ? '2.2 1 0%' : '1 1 0%' }"
      :class="attiva('/saldo') ? 'bg-acc-lime text-on-acc' : 'bg-primary text-primary-fg'">
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.5" cy="12" r="6.5" fill="currentColor"/><circle cx="15.5" cy="12" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg><span v-if="attiva('/saldo')" class="text-[14px] font-medium">Saldo</span>
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
const route = useRoute()
const attiva = (to: string) => (to === '/' ? route.path === '/' : route.path.startsWith(to))
</script>
