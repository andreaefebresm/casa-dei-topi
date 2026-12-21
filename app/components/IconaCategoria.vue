<template>
  <!-- tessera pastello del colore della famiglia + pittogramma scuro a linea -->
  <svg :width="size" :height="size" viewBox="0 0 40 40" aria-hidden="true" class="shrink-0 icona-cat">
    <rect width="40" height="40" rx="12" :fill="colore" />
    <g transform="translate(8 8)" fill="none" stroke="rgb(20 20 19)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"
      v-html="PITTO[chiave]" />
  </svg>
</template>

<script setup lang="ts">
import type { Forma } from '~/utils/iconeCategorie'
const props = withDefaults(defineProps<{ nome?: string | null; emoji?: string | null; entrata?: boolean; size?: number }>(), {
  nome: '', emoji: '', entrata: false, size: 40
})
const ic = computed(() => iconaCategoria(props.nome, props.emoji, props.entrata))
const colore = computed(() => `rgb(var(--acc-${ic.value.tinta}))`)
// cibo fuori casa = posate; cibo a casa = carrello
const chiave = computed(() => chiavePittogramma(props.nome, props.emoji, props.entrata))

// pittogrammi su griglia 24×24 (contenuto statico, non arriva da dati utente)
const PITTO: Record<Forma, string> = {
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
  divano: '<path d="M5.5 10.5V8a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v2.5"/><path d="M3 12.5a1.8 1.8 0 0 1 3.5 0V14h11v-1.5a1.8 1.8 0 0 1 3.5 0V18H3z"/><path d="M5.5 18v2M18.5 18v2"/>',
  rinnovo: '<path d="M19 9a7.5 7.5 0 0 0-13.6-1.5"/><path d="M19.5 3.5V9H14"/><path d="M5 15a7.5 7.5 0 0 0 13.6 1.5"/><path d="M4.5 20.5V15H10"/>',
  regalo: '<rect x="4.5" y="10" width="15" height="10" rx="1.5"/><path d="M3.5 7h17v3h-17zM12 7v13"/><path d="M12 7c-1.2-2.5-4.5-3.6-5.2-1.8C6.2 6.6 9 7 12 7c3 0 5.8-.4 5.2-1.8C16.5 3.4 13.2 4.5 12 7z"/>',
  valigetta: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17M12 11.5v2"/>',
  libro: '<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13"/>',
  salvadanaio: '<path d="M8 4.5h8M8.5 4.5v2.2C6.4 7.8 5 10 5 12.5V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5.5c0-2.5-1.4-4.7-3.5-5.8V4.5"/><path d="M12 11v6M9 14h6"/>',
  sigaretta: '<rect x="3" y="14" width="18" height="4" rx="1"/><path d="M16 14v4"/><path d="M17 11c0-1.5 1.5-1.5 1.5-3S17 6.5 17 5M20 11c0-1.5 1.5-1.5 1.5-3S20 6.5 20 5"/>',
  foglia: '<path d="M5 19C5 10.5 10 5 20 4c0 10-5.5 15-15 15z"/><path d="M5 19 14 10"/>',
  anello: '<circle cx="6.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="17.5" cy="12" r="1.3"/>',
  caffe: '<path d="M4.5 9.5h12V15a4.5 4.5 0 0 1-4.5 4.5H9A4.5 4.5 0 0 1 4.5 15z"/><path d="M16.5 11h1.2a2.6 2.6 0 0 1 0 5.2h-1.4M8.5 3.5v2.5M12.5 3.5v2.5"/>',
  calice: '<path d="M7.5 3.5h9l.5 5a5 5 0 0 1-10 0zM7 9h10M12 13.5v7M8.5 20.5h7"/>',
  pizza: '<path d="M3.5 7.5c5.3-3.3 11.7-3.3 17 0L12 21.5zM5.4 10.6c4.2-2.4 9-2.4 13.2 0"/><circle cx="12" cy="14" r="1.2"/>',
  gelato: '<path d="M7 11.5 12 21l5-9.5"/><path d="M6.5 11.5h11a1.5 1.5 0 0 0 .3-2.9 5.9 5.9 0 0 0-11.6 0 1.5 1.5 0 0 0 .3 2.9z"/>',
  chiave: '<circle cx="8" cy="16" r="4.5"/><path d="M11.2 12.8 20 4M16.5 7.5l3 3M13.8 10.2l2 2"/>',
  attrezzi: '<path d="M20 7.5a5 5 0 0 1-6.7 5.2L7.2 18.8a2 2 0 0 1-2.9-2.9l6.1-6.1A5 5 0 0 1 15.6 3.1L12.9 5.9l.6 3.7 3.7.6z"/>',
  letto: '<path d="M3.5 5v15M3.5 17h17M20.5 20v-6a3 3 0 0 0-3-3H10v6"/><circle cx="6.8" cy="12.8" r="1.6"/>',
  lavatrice: '<rect x="4.5" y="3.5" width="15" height="17" rx="2.5"/><circle cx="12" cy="13.5" r="4"/><path d="M7.5 6.8h2.5M16 6.8h.5M8.3 13.6c1.3-1 2.5-1 3.7 0s2.4 1 3.7 0"/>',
  lampadina: '<path d="M9 16.5c0-1.7-3-3-3-7a6 6 0 0 1 12 0c0 4-3 5.3-3 7zM9.5 19h5M10.8 21.3h2.4"/>',
  fiamma: '<path d="M12.5 3c.5 3.5 5.5 5.8 5.5 11a6 6 0 0 1-12 0c0-2.2 1-3.8 2.3-5 .2 1.5.8 2.3 1.7 2.7C9.8 8.5 10.5 5.2 12.5 3z"/>',
  telefono: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 17.8h2"/>',
  wifi: '<path d="M3.5 9.5a12.5 12.5 0 0 1 17 0M6.5 13a8 8 0 0 1 11 0M9.5 16.3a3.7 3.7 0 0 1 5 0"/><circle cx="12" cy="19.2" r=".6"/>',
  auto: '<path d="M5 11.5 6.7 7a2 2 0 0 1 1.9-1.3h6.8A2 2 0 0 1 17.3 7l1.7 4.5"/><path d="M3.5 17v-3.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2V17zM6 17v2.3M18 17v2.3M7 14.3h1M16 14.3h1"/>',
  bici: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16 9 9h6.5L12 16zM9 9l3 7M18 16 15 6.5h2.3M7.5 6.8h3L9 9"/>',
  benzina: '<path d="M5 20.5V5.5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v15M3.5 20.5h12M5 10h9"/><path d="M14 13h1.5a1.5 1.5 0 0 1 1.5 1.5v2a1.6 1.6 0 0 0 3.2 0V9L17 5.8"/>',
  valigia: '<rect x="6" y="8" width="12" height="11" rx="2"/><path d="M9.5 8V3.5h5V8M10 11.5v4M14 11.5v4M8.5 19v2M15.5 19v2"/>',
  spiaggia: '<path d="M4 12a8 8 0 0 1 16 0zM12 4v16.5M12 4c-2.5 2-3.5 4.5-3.5 8M12 4c2.5 2 3.5 4.5 3.5 8M6 20.5h12"/>',
  montagna: '<path d="M2.5 19.5 9.5 6l4.5 8.5 2-3.5 5.5 8.5z"/><path d="m7.2 10.5 2.3 1.5 2.2-1.7"/>',
  medicina: '<rect x="2.8" y="8" width="18.4" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="m9.2 9.2 5.6 5.6"/>',
  dente: '<path d="M12 5.8c-1.5-1-3-1.8-4.5-1.6C5 4.5 4 6.8 4.5 9.5c.3 1.7 1.2 2.8 1.5 4.5.4 2.3.6 6.5 2.4 6.5 2 0 1.3-5.5 3.6-5.5s1.6 5.5 3.6 5.5c1.8 0 2-4.2 2.4-6.5.3-1.7 1.2-2.8 1.5-4.5.5-2.7-.5-5-3-5.3-1.5-.2-3 .6-4.5 1.6z"/>',
  occhiali: '<circle cx="7" cy="14" r="3.8"/><circle cx="17" cy="14" r="3.8"/><path d="M10.8 13.5c.7-.7 1.7-.7 2.4 0M3.2 13.5 5 7M20.8 13.5 19 7"/>',
  manubrio: '<path d="M8.5 12h7M6.5 6.5h2v11h-2zM15.5 6.5h2v11h-2zM4 9.5v5M20 9.5v5"/>',
  pallone: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8.3 15.5 10.9 14.2 15H9.8L8.5 10.9zM12 8.3V3.5M15.5 10.9l4.6-1.5M14.2 15l2.8 3.9M9.8 15 7 18.9M8.5 10.9 3.9 9.4"/>',
  forbici: '<circle cx="6.5" cy="6.5" r="2.5"/><circle cx="6.5" cy="17.5" r="2.5"/><path d="M8.6 7.9 20 17M8.6 16.1 20 7"/>',
  maglietta: '<path d="M8.5 4 3 7.5l2 4 2.5-1.2V20h9v-9.7L19 11.5l2-4L15.5 4a3.5 3.5 0 0 1-7 0z"/>',
  computer: '<rect x="5" y="5" width="14" height="10" rx="1.8"/><path d="M2.8 18.5h18.4"/>',
  gioco: '<path d="M8 7.5h8a5 5 0 0 1 4.9 4.2l.6 3.5a2.5 2.5 0 0 1-4.5 1.8L15.5 15h-7L7 17a2.5 2.5 0 0 1-4.5-1.8l.6-3.5A5 5 0 0 1 8 7.5zM8.5 9.8v3M7 11.3h3"/><circle cx="15.5" cy="11.3" r=".7"/>',
  musica: '<circle cx="7" cy="17.5" r="2.5"/><circle cx="17" cy="15.5" r="2.5"/><path d="M9.5 17.5V6.5l10-2v11M9.5 10l10-2"/>',
  tv: '<rect x="3.5" y="7.5" width="17" height="11.5" rx="2.5"/><path d="m8.5 3.5 3.5 4 3.5-4M10.5 11v4.5l3.7-2.25z"/>',
  foto: '<path d="M5.5 7.5h2.3L9.3 5h5.4l1.5 2.5h2.3a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V9.5a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="3.3"/>',
  palloncini: '<path d="M12 3a5.5 5.5 0 0 1 5.5 5.7c0 3.5-2.8 6.3-5.5 6.3s-5.5-2.8-5.5-6.3A5.5 5.5 0 0 1 12 3zM12 15l-1.3 2h2.6zM12 17c0 2-1.8 2-1.8 4M14.5 8.5A2.5 2.5 0 0 0 12.3 6"/>',
  bimbo: '<circle cx="12" cy="12.5" r="8"/><path d="M12 4.5c0 1.7 2.5 1.7 2.5.2M9.5 15a3.2 3.2 0 0 0 5 0"/><circle cx="9" cy="11.5" r=".6"/><circle cx="15" cy="11.5" r=".6"/>',
  gatto: '<path d="M5 4.5 9 7a9 9 0 0 1 6 0l4-2.5V13a7 7 0 0 1-14 0z"/><circle cx="9.3" cy="12" r=".6"/><circle cx="14.7" cy="12" r=".6"/><path d="M10.3 15.8c.8.7 1.7.3 1.7-.8 0 1.1.9 1.5 1.7.8"/>',
  ombrello: '<path d="M3.5 12.5a8.5 8.5 0 0 1 17 0c-1.4-1.3-3.2-1.3-4.3 0-1.2-1.3-3-1.3-4.2 0-1.2-1.3-3-1.3-4.2 0-1.1-1.3-2.9-1.3-4.3 0zM12 4V2.5M12 12.5v6a2 2 0 0 0 4 0"/>',
  carta: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M6.5 14.8h3.5"/>',
  scontrino: '<path d="M6 3.5h12v17l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5zM9 8h6M9 11.5h6M9 15h3"/>',
  grafico: '<path d="M4 4v14a2 2 0 0 0 2 2h14M7.5 15.5 11.5 11l3 2.5L20 7M16 7h4v4"/>',
  stellina: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>'
}
</script>
