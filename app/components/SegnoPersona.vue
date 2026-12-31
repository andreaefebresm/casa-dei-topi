<template>
  <!-- cerchio per una persona, mezzaluna per l'altra, due cerchi per il conto comune:
       si distinguono anche senza vedere i colori e con nomi che iniziano uguale -->
  <svg v-if="s" :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true" class="shrink-0">
    <circle v-if="fondo" cx="12" cy="12" r="12" :fill="FONDO[s]" />
    <g fill="rgb(20 20 19)" :transform="fondo ? 'translate(4.8 4.8) scale(.6)' : undefined">
      <circle v-if="s === 'a'" cx="12" cy="12" r="9" />
      <path v-else-if="s === 'b'" d="M16.5 2.6a10 10 0 1 0 0 18.8 10.5 10.5 0 0 1 0-18.8z" />
      <template v-else>
        <circle cx="8" cy="12" r="6.5" />
        <circle cx="16" cy="12" r="5.6" fill="none" stroke="rgb(20 20 19)" stroke-width="1.8" />
      </template>
    </g>
  </svg>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ id?: string | null; comune?: boolean; size?: number; fondo?: boolean }>(), {
  id: null, comune: false, size: 20, fondo: true
})
const { segno } = usePersone()
const s = computed(() => segno(props.id, props.comune))
const FONDO = { a: 'rgb(var(--pers-a))', b: 'rgb(var(--pers-b))', comune: 'rgb(var(--pers-comune))' }
</script>
