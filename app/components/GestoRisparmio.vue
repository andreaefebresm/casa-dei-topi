<template>
  <section v-if="entrata && totale > 0" class="blocco-lime flex flex-col gap-3">
    <div class="font-label text-[12px] uppercase tracking-[0.06em]">Appena arrivati</div>
    <p class="text-[20px] leading-snug">
      Sono arrivati <b>{{ eur(entrata.importo) }}</b>{{ entrata.descrizione ? ` da ${entrata.descrizione}` : '' }}.
      Metti da parte <b>{{ eur(prop.tuo) }}</b><template v-if="prop.tasse > 0"> per te e <b>{{ eur(prop.tasse) }}</b> per le tasse</template>?
    </p>
    <p v-if="prop.tasse > 0" class="text-[13px] text-fg-muted">Tasse: stima.</p>
    <p v-if="errore" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errore }}</p>
    <div class="flex gap-2">
      <button type="button" :disabled="salvando" class="btn bg-on-acc text-white h-14 flex-1" @click="fatto">
        {{ salvando ? 'Salvo…' : 'Fatto, li ho spostati' }}
      </button>
      <button type="button" class="rounded-full px-5 bg-white/60 text-on-acc text-[15px] font-medium" @click="nonOra">Non ora</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { ImpostazioniRisparmio } from '~/composables/useRisparmio'

const props = defineProps<{
  householdId: string
  userId: string
  contoCorrenteId: string
  contoRisparmioId: string
  imp: ImpostazioniRisparmio
  ancoraDaMettere: number
}>()
const emit = defineEmits<{ (e: 'fatto'): void }>()

const supabase = useSupabaseClient() as any
const { proposta } = useRisparmio()
const eur = (n: number) => `€${Math.round(n).toLocaleString('it-IT')}`

const CHIAVE = 'grana-gesto-visti'
const entrata = ref<any>(null)
const salvando = ref(false)
const errore = ref('')

const prop = computed(() => entrata.value
  ? proposta({ importo: entrata.value.importo, iva: entrata.value.iva },
      // un rimborso o un regalo non paga tasse
      entrata.value.lavoro ? props.imp : { ...props.imp, impostePct: 0, profilo: null }, props.ancoraDaMettere)
  : { tuo: 0, tasse: 0 })
const totale = computed(() => prop.value.tuo + prop.value.tasse)

function visti(): string[] {
  try { return JSON.parse(localStorage.getItem(CHIAVE) || '[]') } catch { return [] }
}
function segnaVisto(id: string) {
  try { localStorage.setItem(CHIAVE, JSON.stringify([...visti(), id].slice(-50))) } catch {}
}

// l'ultima entrata sul conto (non buoni) degli ultimi 21 giorni a cui non hai ancora risposto
async function carica() {
  const d = new Date(); d.setDate(d.getDate() - 21)
  let { data, error } = await supabase.from('guadagni')
    .select('id, importo, iva, data, descrizione, conto_id, categoria_id')
    .eq('household_id', props.householdId).eq('chi_guadagna', props.userId)
    .gte('data', d.toLocaleDateString('sv-SE')).lte('data', new Date().toLocaleDateString('sv-SE')).order('data', { ascending: false }).limit(10)
  if (error) {
    ;({ data } = await supabase.from('guadagni')
      .select('id, importo, iva, data, descrizione')
      .eq('household_id', props.householdId).eq('chi_guadagna', props.userId)
      .gte('data', d.toLocaleDateString('sv-SE')).lte('data', new Date().toLocaleDateString('sv-SE')).order('data', { ascending: false }).limit(10))
  }
  const gia = new Set(visti())
  const e = (data || []).find((r: any) => !r.conto_id && !gia.has(String(r.id)))
  let lavoro = true
  if (e?.categoria_id) {
    const { data: cats } = await supabase.from('categories').select('*').eq('household_id', props.householdId).eq('type', 'guadagno')
    lavoro = entrateDaLavoro([e], cats || []).length > 0
  }
  entrata.value = e ? { ...e, importo: Number(e.importo), iva: Number(e.iva) || 0, lavoro } : null
}

async function fatto() {
  if (!entrata.value) return
  errore.value = ''
  salvando.value = true
  const { error } = await supabase.from('trasferimenti').insert({
    household_id: props.householdId,
    da_conto: props.contoCorrenteId,
    a_conto: props.contoRisparmioId,
    importo: totale.value,
    data: new Date().toLocaleDateString('sv-SE'),
    nota: prop.value.tasse > 0 ? `Da parte: ${prop.value.tuo} € tuoi, ${prop.value.tasse} € tasse` : 'Da parte'
  })
  salvando.value = false
  if (error) { errore.value = error.message; return }
  segnaVisto(String(entrata.value.id))
  entrata.value = null
  emit('fatto')
}

function nonOra() {
  if (entrata.value) segnaVisto(String(entrata.value.id))
  entrata.value = null
}

onMounted(carica)
</script>
