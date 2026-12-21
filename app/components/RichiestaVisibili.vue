<template>
  <!-- l'altra persona chiede di vedere le spese private: decide chi legge -->
  <section v-if="daAltro" class="blocco-lilac flex flex-col gap-4">
    <p class="text-[15px]">
      {{ altroNome }} propone di rendere visibili le spese private. Se dici sì, ognuno vedrà le spese private e le entrate dell'altra persona, anche quelle già registrate.
    </p>
    <p v-if="errore" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errore }}</p>
    <div class="grid grid-cols-2 gap-2">
      <button type="button" :disabled="occupato" class="btn bg-white/60 h-12 disabled:opacity-40" @click="rispondi(false)">No, restano nascoste</button>
      <button type="button" :disabled="occupato" class="btn bg-on-acc text-white h-12 disabled:opacity-40" @click="rispondi(true)">Sì, visibili</button>
    </div>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{ mioId: string }>()
const { household, members } = useHousehold()
const { accettaVisibili, annullaVisibili } = useVisibilita()

const chi = computed(() => household.value?.visibili_chiesto_da)
const altro = computed(() => members.value.find((m: any) => m.user_id === chi.value))
const daAltro = computed(() => !!props.mioId && !!altro.value && chi.value !== props.mioId)
const altroNome = computed(() => altro.value?.display_name || 'Il partner')
const occupato = ref(false)
const errore = ref('')

async function rispondi(si: boolean) {
  occupato.value = true
  errore.value = si ? await accettaVisibili() : await annullaVisibili()
  occupato.value = false
}
</script>
