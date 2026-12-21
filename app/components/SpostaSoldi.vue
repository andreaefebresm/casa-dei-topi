<template>
  <!-- sposta soldi tra due dei tuoi conti -->
  <BottomSheet :open="open" title="Sposta soldi" @close="emit('close')">
    <div class="flex items-end gap-2 mb-4">
      <div class="flex-1 min-w-0 flex flex-col gap-3">
        <div>
          <label for="sp-da" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Da</label>
          <select id="sp-da" :value="fDa" class="field" @change="scegli('da', $event)">
            <option v-for="c in conti" :key="c.id" :value="c.id">{{ c.nome }}</option>
          </select>
        </div>
        <div>
          <label for="sp-a" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">A</label>
          <select id="sp-a" :value="fA" class="field" @change="scegli('a', $event)">
            <option v-for="c in conti" :key="c.id" :value="c.id">{{ c.nome }}</option>
          </select>
        </div>
      </div>
      <button type="button" aria-label="Inverti i conti"
        class="h-[52px] w-[52px] shrink-0 rounded-full bg-surface-muted flex items-center justify-center" @click="inverti">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 20V5M4 9l4-4 4 4M16 4v15M12 15l4 4 4-4"/></svg>
      </button>
    </div>
    <label for="sp-imp" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Importo (€)</label>
    <input id="sp-imp" v-model="fImporto" type="text" inputmode="decimal" placeholder="0,00" class="field" />
    <label for="sp-data" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mt-4 mb-2">Data</label>
    <input id="sp-data" v-model="fData" type="date" class="field" />
    <label for="sp-nota" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mt-4 mb-2">Nota</label>
    <input id="sp-nota" v-model="fNota" type="text" placeholder="facoltativa" class="field" />
    <p v-if="err" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ err }}</p>
    <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-4" @click="salva">{{ salvando ? 'Salvo…' : 'Sposta' }}</button>
  </BottomSheet>
</template>

<script setup lang="ts">
const props = defineProps<{
  open: boolean
  householdId: string
  conti: { id: string; nome: string }[]
  da: string // conti già scelti all'apertura
  a: string
}>()
const emit = defineEmits<{ (e: 'close'): void; (e: 'fatto'): void }>()

const supabase = useSupabaseClient() as any
const oggiStr = () => new Date().toLocaleDateString('sv-SE')
const fDa = ref('')
const fA = ref('')
const fImporto = ref('')
const fData = ref(oggiStr())
const fNota = ref('')
const err = ref('')
const salvando = ref(false)

watch(() => props.open, (v) => {
  if (!v) return
  fDa.value = props.da
  fA.value = props.a
  fImporto.value = ''
  fData.value = oggiStr()
  fNota.value = ''
  err.value = ''
}, { immediate: true })

function inverti() { [fDa.value, fA.value] = [fA.value, fDa.value] }
// scegliere da una parte il conto che sta dall'altra li scambia
function scegli(lato: 'da' | 'a', ev: Event) {
  const v = (ev.target as HTMLSelectElement).value
  if (v === (lato === 'da' ? fA.value : fDa.value)) return inverti()
  if (lato === 'da') fDa.value = v
  else fA.value = v
}

async function salva() {
  err.value = ''
  const v = leggiImporto(fImporto.value)
  if (isNaN(v) || v <= 0) { err.value = 'Importo non valido'; return }
  if (!fDa.value || !fA.value || fDa.value === fA.value) { err.value = 'Scegli due conti diversi'; return }
  salvando.value = true
  const { error } = await supabase.from('trasferimenti').insert({
    household_id: props.householdId, da_conto: fDa.value, a_conto: fA.value,
    importo: v, data: fData.value, nota: fNota.value.trim() || null
  })
  salvando.value = false
  if (error) { err.value = error.message; return }
  emit('fatto')
}
</script>
