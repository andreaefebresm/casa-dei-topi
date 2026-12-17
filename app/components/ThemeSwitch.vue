<template>
  <section class="rounded-[28px] bg-card p-5">
    <div class="font-label text-[13px] uppercase tracking-[0.04em]">Aspetto</div>
    <div class="mt-4 grid grid-cols-3 gap-[3px]">
      <button v-for="o in opzioni" :key="o.valore" type="button"
        class="py-3 rounded-full text-[14px]"
        :class="pref === o.valore ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
        :aria-pressed="pref === o.valore"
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
