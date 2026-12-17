<template>
  <nav class="fixed left-1/2 -translate-x-1/2 w-full max-w-[480px] px-2 z-50 flex gap-[3px]"
    style="bottom: max(12px, env(safe-area-inset-bottom))" aria-label="Navigazione principale">

    <NuxtLink to="/" aria-label="Home" :aria-current="attiva('/') ? 'page' : undefined"
      class="h-[60px] rounded-full flex-1 flex items-center justify-center"
      :class="attiva('/') ? 'bg-acc-lime text-on-acc' : 'bg-primary text-primary-fg'">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.2 2.8 10.6V20a1 1 0 0 0 1 1H9v-6.2h6V21h5.2a1 1 0 0 0 1-1v-9.4z"/></svg>
    </NuxtLink>

    <NuxtLink to="/transazioni" aria-label="Movimenti" :aria-current="attiva('/transazioni') ? 'page' : undefined"
      class="h-[60px] rounded-full flex-1 flex items-center justify-center"
      :class="attiva('/transazioni') ? 'bg-acc-lime text-on-acc' : 'bg-primary text-primary-fg'">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.5 7.5c-.9-1.2-2.4-1.9-4.2-1.9-2.4 0-4 1.2-4 3 0 4.6 8.4 2.4 8.4 7 0 1.8-1.7 3-4.2 3-1.9 0-3.4-.7-4.4-2"/></svg>
    </NuxtLink>

    <NuxtLink to="/aggiungi" aria-label="Aggiungi"
      class="h-[60px] rounded-full flex-[2.45] flex items-center justify-center bg-primary text-primary-fg">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
    </NuxtLink>

    <NuxtLink to="/report" aria-label="Report" :aria-current="attiva('/report') ? 'page' : undefined"
      class="h-[60px] rounded-full flex-1 flex items-center justify-center"
      :class="attiva('/report') ? 'bg-acc-lime text-on-acc' : 'bg-primary text-primary-fg'">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="4" y="12" width="4" height="8" rx="1.2"/><rect x="10" y="4" width="4" height="16" rx="1.2"/><rect x="16" y="9" width="4" height="11" rx="1.2"/></svg>
    </NuxtLink>

    <NuxtLink to="/saldo" aria-label="Saldo" :aria-current="attiva('/saldo') ? 'page' : undefined"
      class="h-[60px] rounded-full flex-1 flex items-center justify-center"
      :class="attiva('/saldo') ? 'bg-acc-lime text-on-acc' : 'bg-primary text-primary-fg'">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13M13.5 4.5 17 8l-3.5 3.5M20 16H7M10.5 12.5 7 16l3.5 3.5"/></svg>
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
const route = useRoute()
const attiva = (to: string) => (to === '/' ? route.path === '/' : route.path.startsWith(to))
</script>
