<template>
  <div ref="root" class="relative">
    <div class="flex items-center gap-4 mb-3 min-h-5">
      <div v-if="serie.length > 1" class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-mute">
        <span v-for="s in serie" :key="s.nome" class="flex items-center gap-1.5">
          <span class="inline-block w-2.5 h-2.5 rounded-sm" :style="{ background: s.colore }" />
          {{ s.nome }}
        </span>
      </div>
      <button class="font-label text-[10px] uppercase tracking-[0.18em] text-mute underline underline-offset-4 ml-auto" @click="tabella = !tabella">
        {{ tabella ? 'Grafico' : 'Tabella' }}
      </button>
    </div>

    <div v-if="righe.length === 0" class="font-label text-[11px] uppercase tracking-[0.18em] text-mute text-center py-8">Nessuna spesa in questo mese</div>

    <div v-else-if="!tabella" @pointerleave="tip = null">
      <div v-for="r in righe" :key="r.id"
        class="flex items-center gap-3 py-1.5 px-1 rounded-xl outline-none"
        :class="tip && tip.r.id === r.id ? 'bg-ink/5' : ''"
        tabindex="0"
        :aria-label="`${r.nome}: ${serie.map((s, j) => s.nome + ' ' + eur(r.valori[j])).join(', ')}`"
        @pointermove="mostra(r, $event)" @pointerdown="mostra(r, $event)" @focus="mostraFocus(r)" @blur="tip = null">
        <div class="w-28 shrink-0 text-sm text-ink truncate">{{ r.icona }} {{ r.nome }}</div>
        <div class="flex-1 min-w-0 flex items-center gap-2">
          <div class="flex gap-0.5 h-3.5" :style="{ width: (totale(r) / massimoTot) * 78 + '%' }">
            <template v-for="(s, j) in serie" :key="s.nome">
              <div v-if="(r.valori[j] ?? 0) > 0" class="h-full"
                :style="{ flex: (r.valori[j] ?? 0) + ' 1 0', background: s.colore, borderRadius: j === ultimoIdx(r) ? '0 4px 4px 0' : '0' }" />
            </template>
          </div>
          <span class="text-xs text-mute shrink-0 tabular-nums">{{ eur(totale(r)) }}</span>
        </div>
      </div>
    </div>

    <div v-if="tip && !tabella"
      class="pointer-events-none absolute z-10 bg-card border border-line rounded-2xl px-3 py-2 shadow-float"
      :style="{ top: tip.y + 'px', left: `min(max(${tip.x}px, 80px), calc(100% - 80px))`, transform: 'translate(-50%, -110%)' }">
      <div class="text-xs text-mute mb-1 whitespace-nowrap">{{ tip.r.nome }}</div>
      <div v-for="(s, j) in serie" :key="s.nome" class="flex items-center gap-2 whitespace-nowrap">
        <span class="inline-block w-3 h-0.5 rounded" :style="{ background: s.colore }" />
        <span class="text-sm font-medium text-ink">{{ eur(tip.r.valori[j]) }}</span>
        <span class="text-xs text-mute">{{ s.nome }}</span>
      </div>
    </div>

    <table v-if="tabella && righe.length" class="w-full text-sm">
      <thead>
        <tr class="text-mute text-xs text-left">
          <th class="font-medium py-1">Categoria</th>
          <th v-for="s in serie" :key="s.nome" class="font-medium py-1 text-right">{{ s.nome }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in righe" :key="r.id" class="border-t border-line">
          <td class="py-1.5 text-mute">{{ r.icona }} {{ r.nome }}</td>
          <td v-for="(s, j) in serie" :key="s.nome" class="py-1.5 text-right tabular-nums">{{ eur(r.valori[j]) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
interface Serie { nome: string; colore: string }
interface Riga { id: string; nome: string; icona?: string; valori: number[] }

const props = defineProps<{ serie: Serie[]; righe: Riga[] }>()

const root = ref<HTMLElement | null>(null)
const tabella = ref(false)
const tip = ref<{ r: Riga; x: number; y: number } | null>(null)

const eur = (n?: number) => '€' + (n ?? 0).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const totale = (r: Riga) => r.valori.reduce((a, b) => a + b, 0)
const massimoTot = computed(() => Math.max(1, ...props.righe.map(totale)))
const ultimoIdx = (r: Riga) => {
  for (let j = r.valori.length - 1; j >= 0; j--) if ((r.valori[j] ?? 0) > 0) return j
  return -1
}

function mostra(r: Riga, e: PointerEvent) {
  const box = root.value?.getBoundingClientRect()
  if (!box) return
  tip.value = { r, x: e.clientX - box.left, y: e.clientY - box.top }
}
function mostraFocus(r: Riga) {
  tip.value = { r, x: (root.value?.clientWidth ?? 200) / 2, y: 60 }
}
</script>
