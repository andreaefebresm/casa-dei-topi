<template>
  <span class="inline-flex items-center gap-1 whitespace-nowrap">
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path :d="diff > 0 ? 'M7 12V2M3 6l4-4 4 4' : 'M7 2v10M3 8l4 4 4-4'" />
    </svg>
    <span class="sr-only">{{ diff > 0 ? 'in più' : 'in meno' }}</span>{{ euro0(Math.abs(diff)) }}
  </span>
</template>

<script setup lang="ts">
defineProps<{ diff: number }>()
</script>
