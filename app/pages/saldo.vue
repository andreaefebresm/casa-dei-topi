<template><div /></template>

<script setup lang="ts">
// il Saldo ora vive in Noi
definePageMeta({ middleware: 'auth' })
await navigateTo('/noi', { replace: true })
</script>
