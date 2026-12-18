<template>
  <!-- tessera pastello del colore della famiglia + pittogramma scuro a linea -->
  <svg :width="size" :height="size" viewBox="0 0 40 40" aria-hidden="true" class="shrink-0 icona-cat">
    <rect width="40" height="40" rx="12" :fill="colore" />
    <g transform="translate(8 8)" fill="none" stroke="rgb(20 20 19)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"
      v-html="PITTO[chiave]" />
  </svg>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ nome?: string | null; emoji?: string | null; entrata?: boolean; size?: number }>(), {
  nome: '', emoji: '', entrata: false, size: 40
})
const ic = computed(() => iconaCategoria(props.nome, props.emoji, props.entrata))
const colore = computed(() => `rgb(var(--acc-${ic.value.tinta}))`)
// cibo fuori casa = posate; cibo a casa = carrello
const chiave = computed(() => (ic.value.forma === 'cerchio' && ic.value.fuori ? 'posate' : ic.value.forma))

// pittogrammi su griglia 24×24 (contenuto statico, non arriva da dati utente)
const PITTO: Record<string, string> = {
  cerchio: '<path d="M3 4h2.5l2.2 11h10.6L20.5 7H7"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
  posate: '<path d="M7 3v7a2 2 0 0 0 4 0V3M9 10v11M16.5 21V3c-2 1.5-3 4-3 7v3h3"/>',
  tetto: '<path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
  mezzaluna: '<path d="M13 2.5 5.5 13.5H12l-1 8 7.5-11H12z"/>',
  pillola: '<rect x="5" y="3.5" width="14" height="14" rx="3.5"/><path d="M5 11h14M8.5 21l1.5-3.5M15.5 21 14 17.5"/><circle cx="9" cy="14.3" r=".8"/><circle cx="15" cy="14.3" r=".8"/>',
  croce: '<path d="M12 20.5s-8-4.8-8-10.4A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 8 2.5c0 5.6-8 10.4-8 10.4z"/>',
  fiore: '<path d="M3.5 8V6.5h17V8a2.5 2.5 0 0 0 0 5v4.5h-17V13a2.5 2.5 0 0 0 0-5zM14 6.5v11"/>',
  rombo: '<path d="M5 8h14l-1 12.5H6zM9 8V6.5a3 3 0 0 1 6 0V8"/>',
  arco: '<path d="M10.5 13.5 4 17v-2l6.5-5V5a1.5 1.5 0 0 1 3 0v5l6.5 5v2l-6.5-3.5V18l2 1.5V21L12 20l-3.5 1v-1.5l2-1.5z"/>',
  barre: '<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 10v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4M5 14v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4"/>',
  gocce: '<path d="M12 3c-3 4.5-6 8-6 11.2a6 6 0 0 0 12 0C18 11 15 7.5 12 3z"/>',
  impronta: '<ellipse cx="12" cy="16" rx="4.5" ry="3.8"/><circle cx="6" cy="10.5" r="1.7"/><circle cx="9.5" cy="6.5" r="1.7"/><circle cx="14.5" cy="6.5" r="1.7"/><circle cx="18" cy="10.5" r="1.7"/>',
  stella: '<circle cx="12" cy="12" r="8.5"/><path d="M14.8 8.8a3.7 3.7 0 1 0 0 6.4M7.5 11h5.5M7.5 13.2h5.5"/>',
  anello: '<circle cx="6.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="17.5" cy="12" r="1.3"/>'
}
</script>
