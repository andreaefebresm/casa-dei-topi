<template>
  <div class="flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
    <span class="flex items-center gap-1.5"><i class="block h-2.5 w-2.5 rounded-full bg-fg" />{{ ora }}</span>
    <span v-if="prima" class="flex items-center gap-1.5"><i class="block h-2.5 w-2.5 rounded-full bg-fg/25" />{{ prima }}</span>
  </div>
</template>

<script setup lang="ts">
defineProps<{ ora: string; prima: string }>()
</script>
