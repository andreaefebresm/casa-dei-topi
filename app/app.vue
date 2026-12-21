<template>
  <NuxtPwaManifest />
  <NuxtRouteAnnouncer />
  <NuxtPage />
  <BottomNav v-if="showNav" />
</template>

<script setup lang="ts">
const route = useRoute()
const showNav = computed(() => !['login', 'onboarding', 'il-tuo-anno'].includes(route.name as string))
</script>