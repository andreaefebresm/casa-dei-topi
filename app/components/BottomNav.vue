<template>
  <nav class="fixed bottom-0 left-0 right-0 bg-zinc-950 border-t border-zinc-800 flex items-center h-16 pb-safe">
    <NuxtLink
      to="/"
      class="flex-1 flex flex-col items-center justify-center gap-1 text-xs font-medium"
      :class="route.path === '/' ? 'text-white' : 'text-zinc-600'"
    >
      <span class="text-xl">🏠</span>
      Dashboard
    </NuxtLink>
    <NuxtLink
      to="/aggiungi"
      class="flex-1 flex flex-col items-center justify-center gap-1 text-xs font-medium"
      :class="route.path === '/aggiungi' ? 'text-white' : 'text-zinc-600'"
    >
      <span class="w-10 h-10 bg-white rounded-full flex items-center justify-center text-zinc-950 text-xl font-bold">+</span>
    </NuxtLink>
    <NuxtLink
      to="/impostazioni"
      class="flex-1 flex flex-col items-center justify-center gap-1 text-xs font-medium"
      :class="route.path === '/impostazioni' ? 'text-white' : 'text-zinc-600'"
    >
      <span class="text-xl">⚙️</span>
      Impostazioni
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
const route = useRoute()
</script>