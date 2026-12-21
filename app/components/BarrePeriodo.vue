<template>
  <!-- barre semplici sopra un blocco di colore: scure quelle in evidenza -->
  <div role="img" :aria-label="descrizione">
    <div class="flex items-end" :style="{ gap: `${valori.length > 6 ? 6 : 10}px` }" aria-hidden="true">
      <div v-for="(v, i) in valori" :key="i" class="flex-1 min-w-0 flex flex-col items-center gap-1.5">
        <span :class="valori.length > 9 ? 'text-[10px]' : 'text-[12px]'" class="font-medium whitespace-nowrap h-4 leading-4">{{ conNumero.includes(i) && v > 0 ? euro0(v) : '' }}</span>
        <i class="block w-full rounded-md" :class="evidenza.includes(i) ? 'bg-fg' : 'bg-fg/20'"
          :style="{ height: v > 0 ? `${Math.max(3, (v / massimo) * altezza)}px` : '2px' }" />
        <span :class="valori.length > 9 ? 'text-[11px]' : 'text-[12px]'" class="text-fg-muted whitespace-nowrap">{{ etichette[i] }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  valori: number[]
  etichette: string[]
  nomi: string[] // per chi usa un lettore di schermo
  evidenza?: number[]
  conNumero?: number[]
  altezza?: number
}>(), { evidenza: () => [], conNumero: () => [], altezza: 90 })

const massimo = computed(() => Math.max(1, ...props.valori))
const descrizione = computed(() => props.valori.map((v, i) => `${props.nomi[i]}: ${euro0(v)}`).join(', '))
</script>
