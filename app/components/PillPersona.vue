<template>
  <span class="inline-flex max-w-full items-center gap-1 rounded-full py-0.5 pl-1.5 pr-2 text-[12px] font-medium leading-tight text-on-acc"
    :style="{ background: `rgb(var(--pers-${s || 'comune'}))` }">
    <SegnoPersona :id="id" :comune="comune" :size="11" :fondo="false" />
    <span class="truncate">{{ nomePersona(id, comune) }}</span>
  </span>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ id?: string | null; comune?: boolean }>(), { id: null, comune: false })
const { segno, nomePersona } = usePersone()
const s = computed(() => segno(props.id, props.comune))
</script>
