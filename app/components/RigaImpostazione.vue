<template>
  <component :is="to ? NuxtLink : 'button'" :to="to || undefined" :type="to ? undefined : 'button'"
    class="w-full flex items-center gap-3 py-4 text-left border-b border-border last:border-b-0">
    <span class="shrink-0">{{ nome }}</span>
    <span class="ml-auto min-w-0 truncate text-[14px] text-fg-muted">{{ valore }}</span>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0"><path d="M9 6l6 6-6 6" /></svg>
  </component>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
// con "to" è un link, senza apre un foglio (@click)
defineProps<{ nome: string; valore?: string; to?: string }>()
</script>
