<template>
  <div class="relative">
    <div class="flex items-center gap-4 mb-3 min-h-5">
      <div v-if="serie.length > 1" class="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-mute">
        <span v-for="s in serie" :key="s.nome" class="flex items-center gap-1.5">
          <span class="inline-block w-2.5 h-2.5 rounded-sm" :style="{ background: s.colore }" />
          {{ s.nome }}
        </span>
      </div>
      <button type="button" class="font-label text-[11px] uppercase tracking-[0.04em] text-mute underline underline-offset-4 ml-auto" @click="tabella = !tabella">
        {{ tabella ? 'Grafico' : 'Tabella' }}
      </button>
    </div>

    <svg
      v-if="!tabella"
      :viewBox="`0 0 ${W} ${H}`"
      class="w-full h-auto block touch-pan-y"
      role="img"
      :aria-label="titolo"
      @pointerleave="tip = null"
    >
      <!-- griglia + asse Y -->
      <g v-for="t in ticks" :key="t">
        <line :x1="PL" :x2="W - PR" :y1="yPos(t)" :y2="yPos(t)"
          :class="t === 0 ? 'stroke-sand' : 'stroke-line'" stroke-width="1" />
        <text :x="PL - 6" :y="yPos(t) + 3.5" text-anchor="end" font-size="11" class="fill-mute">{{ num(t) }}</text>
      </g>

      <!-- barre -->
      <g v-for="(c, i) in categorie" :key="'g' + i" :opacity="tip === null || tip.i === i ? 1 : 0.55">
        <template v-for="(s, j) in serie" :key="s.nome">
          <path v-if="(s.valori[i] ?? 0) > 0" :d="barPath(i, j, s.valori[i] ?? 0)" :style="{ fill: s.colore }" />
        </template>
      </g>

      <!-- etichetta sul massimo -->
      <text v-if="massimo" :x="massimo.x" :y="massimo.y - 5" text-anchor="middle" font-size="11" class="fill-ink">
        {{ num(massimo.v) }}
      </text>

      <!-- asse X -->
      <text v-for="(c, i) in categorie" :key="'x' + i" :x="slotCx(i)" :y="H - 6"
        text-anchor="middle" font-size="11" class="fill-mute">{{ c }}</text>

      <!-- area di hover/tocco: l'intero slot -->
      <rect v-for="(c, i) in categorie" :key="'h' + i"
        :x="PL + i * slot" :y="PT" :width="slot" :height="plotH + PB"
        class="fill-ink" :fill-opacity="tip && tip.i === i ? 0.06 : 0"
        tabindex="0" :aria-label="`${etichetteLunghe[i] || c}: ${serie.map(s => s.nome + ' ' + eur(s.valori[i])).join(', ')}`"
        @pointermove="mostra(i)" @pointerdown="mostra(i)" @focus="mostra(i)" @blur="tip = null" />
    </svg>

    <!-- tooltip -->
    <div v-if="tip && !tabella"
      class="pointer-events-none absolute z-10 bg-paper border border-line rounded-2xl px-3 py-2"
      :style="{ top: '28px', left: `min(max(${(slotCx(tip.i) / W) * 100}%, 76px), calc(100% - 76px))`, transform: 'translateX(-50%)' }">
      <div class="text-[13px] text-mute mb-1 whitespace-nowrap">{{ etichetteLunghe[tip.i] || categorie[tip.i] }}</div>
      <div v-for="s in serie" :key="s.nome" class="flex items-center gap-2 whitespace-nowrap">
        <span class="inline-block w-3 h-0.5 rounded" :style="{ background: s.colore }" />
        <span class="text-[14px] text-ink">{{ eur(s.valori[tip.i]) }}</span>
        <span class="text-[13px] text-mute">{{ s.nome }}</span>
      </div>
    </div>

    <!-- vista tabella -->
    <table v-else-if="tabella" class="w-full text-[14px]">
      <thead>
        <tr class="text-mute text-[13px] text-left">
          <th class="font-normal py-1">Mese</th>
          <th v-for="s in serie" :key="s.nome" class="font-normal py-1 text-right">{{ s.nome }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(c, i) in categorie" :key="i" class="border-t border-line">
          <td class="py-2 text-mute">{{ etichetteLunghe[i] || c }}</td>
          <td v-for="s in serie" :key="s.nome" class="py-2 text-right tabular-nums">{{ eur(s.valori[i]) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
interface Serie { nome: string; colore: string; valori: number[] }

const props = defineProps<{
  titolo: string
  categorie: string[]
  etichetteLunghe?: string[]
  serie: Serie[]
}>()

const etichetteLunghe = computed(() => props.etichetteLunghe ?? [])

const W = 340, H = 200
const PL = 38, PR = 6, PT = 16, PB = 22
const plotW = W - PL - PR
const plotH = H - PT - PB

const tabella = ref(false)
const tip = ref<{ i: number } | null>(null)
const mostra = (i: number) => { tip.value = { i } }

const num = (n?: number) => (n ?? 0).toLocaleString('it-IT', { maximumFractionDigits: 0 })
const eur = (n?: number) => '€' + (n ?? 0).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// ticks "tondi": 0, 500, 1.000, ...
function tickValues(max: number) {
  if (max <= 0) return [0, 1]
  const grezzo = max / 4
  const mag = Math.pow(10, Math.floor(Math.log10(grezzo)))
  const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= grezzo) || mag * 10
  const out: number[] = []
  for (let v = 0; v <= Math.ceil(max / step) * step + 1e-9; v += step) out.push(Math.round(v * 100) / 100)
  return out
}

const maxValore = computed(() => Math.max(0, ...props.serie.flatMap(s => s.valori)))
const ticks = computed(() => tickValues(maxValore.value))
const yMax = computed(() => ticks.value[ticks.value.length - 1] || 1)
const yPos = (v: number) => PT + plotH - (v / yMax.value) * plotH

const n = computed(() => props.categorie.length)
const slot = computed(() => plotW / Math.max(1, n.value))
const slotCx = (i: number) => PL + i * slot.value + slot.value / 2

const GAP = 2
const k = computed(() => Math.max(1, props.serie.length))
const barW = computed(() => Math.min(24, (slot.value * 0.78 - GAP * (k.value - 1)) / k.value))
const groupW = computed(() => barW.value * k.value + GAP * (k.value - 1))

function barPath(i: number, j: number, v: number) {
  const x = slotCx(i) - groupW.value / 2 + j * (barW.value + GAP)
  const h = (v / yMax.value) * plotH
  const y = PT + plotH - h
  const r = Math.min(4, h, barW.value / 2)
  const w = barW.value
  // angoli arrotondati solo in alto, base piatta sulla linea di zero
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`
}

// un solo valore etichettato: il massimo assoluto
const massimo = computed(() => {
  let bi = -1, bj = 0, bv = 0
  props.serie.forEach((s, j) => s.valori.forEach((v, i) => {
    if (v > bv) { bv = v; bi = i; bj = j }
  }))
  if (bi < 0) return null
  const x = slotCx(bi) - groupW.value / 2 + bj * (barW.value + GAP) + barW.value / 2
  return { v: bv, x: Math.min(W - PR - 14, Math.max(PL + 14, x)), y: yPos(bv) }
})
</script>
