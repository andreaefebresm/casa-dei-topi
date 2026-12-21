<template>
  <!-- due barre con il loro numero: questo periodo (piena) sopra, quello prima (chiara) sotto -->
  <div class="flex flex-col gap-1" :class="grande ? 'text-[17px]' : 'text-[14px]'">
    <div v-for="b in barre" :key="b.nome" class="flex items-center gap-2">
      <span class="sr-only">{{ b.nome }}:</span>
      <span class="flex-1 min-w-0" aria-hidden="true">
        <i class="block rounded-full" :class="[b.piena ? 'bg-fg' : 'bg-fg/25', grande ? 'h-3.5' : 'h-2']"
          :style="{ width: b.valore > 0 ? `max(4px, ${(b.valore / Math.max(1, massimo)) * 100}%)` : '4px' }" />
      </span>
      <span class="min-w-[58px] text-right whitespace-nowrap" :class="b.piena ? 'font-medium' : 'text-fg-muted'">{{ euro0(b.valore) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ ora: number; prima: number | null; massimo: number; nomeOra: string; nomePrima: string; grande?: boolean }>(), { grande: false })
const barre = computed(() => [
  { nome: props.nomeOra, valore: props.ora, piena: true },
  ...(props.prima === null ? [] : [{ nome: props.nomePrima, valore: props.prima, piena: false }])
])
</script>
