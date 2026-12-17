<template>
  <svg :width="size" :height="size" viewBox="0 0 40 40" aria-hidden="true" class="shrink-0 icona-cat">
    <!-- quadrato scuro = fuori casa -->
    <rect v-if="ic.fuori" x="3" y="3" width="21" height="21" rx="3" :fill="scuro" />
    <g :transform="ic.fuori ? 'translate(13 13)' : 'translate(8 8)'" :fill="colore" :stroke="scuro" stroke-width="1.6" stroke-linejoin="round">
      <circle v-if="ic.forma === 'cerchio'" cx="12" cy="12" r="11" />
      <path v-else-if="ic.forma === 'tetto'" d="M12 1.5 23 22.5H1z" />
      <path v-else-if="ic.forma === 'mezzaluna'" d="M0.5 19a11.5 11.5 0 0 1 23 0z" />
      <rect v-else-if="ic.forma === 'pillola'" x="0.8" y="5" width="22.4" height="14" rx="7" />
      <path v-else-if="ic.forma === 'croce'" d="M8.5 1h7v7.5H23v7h-7.5V23h-7v-7.5H1v-7h7.5z" />
      <path v-else-if="ic.forma === 'fiore'" :d="FIORE" />
      <path v-else-if="ic.forma === 'rombo'" d="M12 0.8 23.2 12 12 23.2 0.8 12z" />
      <path v-else-if="ic.forma === 'arco'" d="M2 23V12a10 10 0 0 1 20 0v11z" />
      <template v-else-if="ic.forma === 'barre'">
        <rect x="1" y="2" width="22" height="5.5" rx="2.75" />
        <rect x="1" y="9.25" width="22" height="5.5" rx="2.75" />
        <rect x="1" y="16.5" width="22" height="5.5" rx="2.75" />
      </template>
      <path v-else-if="ic.forma === 'gocce'" d="M12 1C9 5.5 3.5 11 3.5 15.5a8.5 8.5 0 0 0 17 0C20.5 11 15 5.5 12 1z" />
      <template v-else-if="ic.forma === 'impronta'">
        <ellipse cx="12" cy="16" rx="6.5" ry="5.8" />
        <circle cx="3.6" cy="9" r="2.6" /><circle cx="8.6" cy="3.6" r="2.6" />
        <circle cx="15.4" cy="3.6" r="2.6" /><circle cx="20.4" cy="9" r="2.6" />
      </template>
      <path v-else-if="ic.forma === 'stella'" d="M12 0.5Q13.6 10.4 23.5 12 13.6 13.6 12 23.5 10.4 13.6 0.5 12 10.4 10.4 12 0.5z" />
      <circle v-else cx="12" cy="12" r="8.5" fill="none" :stroke="scuro" stroke-width="5" />
    </g>
  </svg>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ nome?: string | null; emoji?: string | null; entrata?: boolean; size?: number }>(), {
  nome: '', emoji: '', entrata: false, size: 40
})
const ic = computed(() => iconaCategoria(props.nome, props.emoji, props.entrata))
const colore = computed(() => `rgb(var(--acc-${ic.value.tinta}))`)
const scuro = 'rgb(var(--fg))'

// fiore a sei petali, come nei riferimenti: un'unica sagoma fatta di archi
const FIORE = (() => {
  const c = 12, R = 5, r = 4.1, n = 6
  let d = ''
  for (let i = 0; i < n; i++) {
    const a1 = (i - 0.5) * (2 * Math.PI / n), a2 = (i + 0.5) * (2 * Math.PI / n)
    const p = (a: number) => `${(c + R * Math.cos(a)).toFixed(2)} ${(c + R * Math.sin(a)).toFixed(2)}`
    d += (i === 0 ? `M${p(a1)}` : '') + `A${r} ${r} 0 1 1 ${p(a2)}`
  }
  return d + 'z'
})()
</script>
