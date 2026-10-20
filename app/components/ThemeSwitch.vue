<template>
  <section class="rounded-[28px] bg-card shadow-float p-5">
    <div class="font-label text-[11px] uppercase tracking-[0.18em] text-mute">Aspetto</div>
    <div class="mt-3 grid grid-cols-3 gap-1 bg-paper rounded-full p-1 text-[13px]">
      <button v-for="o in opzioni" :key="o.valore" class="py-2 rounded-full"
        :class="pref === o.valore ? 'bg-nav text-navfg font-medium' : 'text-mute'"
        @click="imposta(o.valore)">{{ o.nome }}</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { TemaPref } from '~/composables/useTema'

const { pref, imposta } = useTema()
const opzioni: { valore: TemaPref; nome: string }[] = [
  { valore: 'system', nome: 'Sistema' },
  { valore: 'light', nome: 'Chiaro' },
  { valore: 'dark', nome: 'Scuro' }
]
</script>
