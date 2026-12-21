<template>
  <!-- da cosa è fatto il numero: la stessa «tua parte» compare in Io e in Noi, e li collega -->
  <div class="flex flex-col gap-2 text-[14px]">
    <template v-if="vista === 'io'">
      <div class="flex justify-between gap-3"><span>Spese solo tue</span><span>{{ euro0(solo) }}</span></div>
      <div class="flex justify-between gap-3"><span>La tua parte di quelle condivise</span><span>{{ euro0(parte) }}</span></div>
    </template>
    <template v-else>
      <div class="flex justify-between gap-3"><span>La tua parte</span><span>{{ euro0(parte) }}</span></div>
      <div class="flex justify-between gap-3"><span>La parte di {{ altroNome }}</span><span>{{ euro0(somma(voci) - parte) }}</span></div>
    </template>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ voci: Voce[]; vista: Vista; altroNome: string }>()
const mie = (v: Voce[]) => v.reduce((a, x) => a + x.mia, 0)
const parte = computed(() => mie(props.voci.filter(v => v.condivisa)))
const solo = computed(() => mie(props.voci.filter(v => !v.condivisa)))
</script>
