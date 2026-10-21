<template>
  <div class="min-h-screen app-bg text-ink font-sans pb-40">
    <div class="flex flex-col gap-[3px] px-2 pt-4">

      <!-- intestazione -->
      <div class="flex items-center justify-between pb-6">
        <h1 class="font-display text-[32px] leading-none">Aggiungi</h1>
        <button type="button" aria-label="Chiudi" class="h-11 w-11 rounded-full bg-card flex items-center justify-center" @click="router.push('/')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>

      <!-- tipo -->
      <div class="grid grid-cols-2 gap-[3px]" role="group" aria-label="Tipo">
        <button type="button" :aria-pressed="tipo === 'spesa'"
          :class="tipo === 'spesa' ? 'bg-giallo text-black' : 'bg-card text-ink'"
          class="h-[54px] rounded-[20px] text-[15px]" @click="tipo = 'spesa'">Uscita</button>
        <button type="button" :aria-pressed="tipo === 'guadagno'"
          :class="tipo === 'guadagno' ? 'bg-giallo text-black' : 'bg-card text-ink'"
          class="h-[54px] rounded-[20px] text-[15px]" @click="tipo = 'guadagno'">Entrata</button>
      </div>

      <!-- importo -->
      <section class="bg-card rounded-[28px] p-5">
        <label for="ag-importo" class="font-label text-[13px] uppercase tracking-[0.04em] block mb-4">Importo</label>
        <div class="flex items-center gap-2">
          <span class="font-display text-[36px] text-mute">€</span>
          <input id="ag-importo" v-model="importo" type="text" inputmode="decimal" placeholder="0,00"
            class="bg-transparent text-ink font-display text-[52px] leading-none w-full outline-none placeholder:text-mute/40" />
        </div>
      </section>

      <!-- di cui IVA (solo entrate) -->
      <section v-if="tipo === 'guadagno'" class="bg-card rounded-[28px] p-5">
        <label for="ag-iva" class="font-label text-[13px] uppercase tracking-[0.04em] block mb-3">Di cui IVA</label>
        <div class="flex items-center gap-2">
          <input id="ag-iva" v-model="iva" type="text" inputmode="decimal" placeholder="0,00"
            class="flex-1 min-w-0 bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
          <button type="button" class="h-[52px] shrink-0 rounded-full bg-paper px-5 text-[14px]" @click="calcolaIva22">22%</button>
        </div>
        <p class="mt-3 text-[13px] text-mute">
          Se l'importo è quello della fattura con l'IVA inclusa, "22%" calcola la parte di IVA. Lascia vuoto se non c'è IVA (es. importi senza fattura).
        </p>
      </section>

      <!-- chi paga (solo se più di un membro) -->
      <section v-if="members.length > 1" class="bg-card rounded-[28px] p-5">
        <div class="font-label text-[13px] uppercase tracking-[0.04em] mb-3">
          {{ tipo === 'guadagno' ? 'Chi ha guadagnato' : 'Chi ha pagato' }}
        </div>
        <div class="grid gap-2" :style="{ gridTemplateColumns: `repeat(${colonnePagatore}, minmax(0, 1fr))` }">
          <button v-for="m in members" :key="m.user_id" type="button"
            :class="pagatoreTipo === 'membro' && chiPaga === m.user_id ? 'bg-giallo text-black' : 'bg-paper text-ink'"
            class="rounded-full py-3 text-[14px] truncate px-3"
            @click="pagatoreTipo = 'membro'; chiPaga = m.user_id">{{ m.display_name }}</button>
          <button v-if="mostraComune" type="button"
            :class="pagatoreTipo === 'comune' ? 'bg-giallo text-black' : 'bg-paper text-ink'"
            class="rounded-full py-3 text-[14px]"
            @click="pagatoreTipo = 'comune'; chiPaga = ''">Comune</button>
        </div>
      </section>

      <!-- ambito (solo se più di un membro e tipo spesa) -->
      <section v-if="tipo === 'spesa' && members.length > 1" class="bg-card rounded-[28px] p-5">
        <div class="font-label text-[13px] uppercase tracking-[0.04em] mb-3">Ambito</div>
        <div class="grid grid-cols-2 gap-2">
          <button type="button" :class="ambito === 'condivisa' ? 'bg-giallo text-black' : 'bg-paper text-ink'"
            class="rounded-full py-3 text-[14px]" @click="ambito = 'condivisa'">Condivisa</button>
          <button type="button" :class="ambito === 'privata' ? 'bg-giallo text-black' : 'bg-paper text-ink'"
            class="rounded-full py-3 text-[14px]" @click="ambito = 'privata'">Privata</button>
        </div>
      </section>

      <!-- per chi (solo sulle spese private) -->
      <section v-if="tipo === 'spesa' && ambito === 'privata' && members.length > 1" class="bg-card rounded-[28px] p-5">
        <div class="font-label text-[13px] uppercase tracking-[0.04em] mb-3">Per chi</div>
        <div class="grid gap-2" :style="{ gridTemplateColumns: `repeat(${members.length}, minmax(0, 1fr))` }">
          <button v-for="m in members" :key="m.user_id" type="button"
            :class="perChi === m.user_id ? 'bg-giallo text-black' : 'bg-paper text-ink'"
            class="rounded-full py-3 text-[14px] truncate px-3"
            @click="perChi = m.user_id">{{ m.display_name }}</button>
        </div>
      </section>

      <!-- categoria -->
      <section class="bg-card rounded-[28px] p-5">
        <div class="font-label text-[13px] uppercase tracking-[0.04em] mb-3">Categoria</div>
        <div class="flex flex-wrap gap-2">
          <button v-for="c in categorieFiltrate" :key="c.id" type="button"
            :class="categoriaId === c.id ? 'bg-giallo text-black' : 'bg-paper text-ink'"
            class="rounded-full px-4 py-2.5 text-[14px]"
            @click="categoriaId = c.id">{{ c.icon }} {{ c.name }}</button>
        </div>
      </section>

      <!-- descrizione -->
      <section class="bg-card rounded-[28px] p-5">
        <label for="ag-desc" class="font-label text-[13px] uppercase tracking-[0.04em] block mb-3">Descrizione</label>
        <input id="ag-desc" v-model="descrizione" type="text" placeholder="es. cena da Mario, stipendio…"
          class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
      </section>

      <!-- data -->
      <section class="bg-card rounded-[28px] p-5">
        <label for="ag-data" class="font-label text-[13px] uppercase tracking-[0.04em] block mb-3">Data</label>
        <input id="ag-data" v-model="data" type="date"
          class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink outline-none border border-transparent focus:border-ink" />
      </section>

      <p v-if="error" class="text-[14px] flex items-center gap-2 px-3 py-3">
        <span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ error }}
      </p>

      <button type="button" :disabled="loading"
        class="mt-3 h-14 rounded-full bg-ink text-paper text-[14px] uppercase tracking-[0.08em] disabled:opacity-40"
        @click="submit">
        {{ loading ? 'Salvataggio…' : tipo === 'guadagno' ? 'Aggiungi entrata' : 'Aggiungi spesa' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const router = useRouter()
const { members, household, loadHousehold } = useHousehold()

const tipo = ref<'spesa' | 'guadagno'>('spesa')
const importo = ref('')
const iva = ref('')
const pagatoreTipo = ref<'membro' | 'comune'>('membro')
const chiPaga = ref('')
const ambito = ref<'condivisa' | 'privata'>('condivisa')
const perChi = ref('')
const categoriaId = ref('')
const descrizione = ref('')
// data locale (toISOString dà la data UTC: tra mezzanotte e le 2 in Italia risultava ieri)
const data = ref(new Date().toLocaleDateString('sv-SE'))
const loading = ref(false)
const error = ref('')

const categorie = ref<any[]>([])

// "Comune" solo per le uscite condivise (non ha senso per le entrate)
const mostraComune = computed(() =>
  tipo.value === 'spesa' && !!household.value?.has_conto_comune && ambito.value === 'condivisa')

const colonnePagatore = computed(() => mostraComune.value ? members.value.length + 1 : members.value.length)

const categorieFiltrate = computed(() =>
  categorie.value.filter(c => c.type === tipo.value && !c.is_hidden)
)

onMounted(async () => {
  await loadHousehold()
  if (members.value.length > 0) {
    chiPaga.value = members.value[0].user_id
    perChi.value = members.value[0].user_id
  }

  const { data: cats } = await supabase
    .from('categories')
    .select('*')
    .eq('household_id', household.value?.id) as any
  categorie.value = cats || []
  if (categorieFiltrate.value.length > 0) categoriaId.value = categorieFiltrate.value[0].id
})

watch(tipo, () => {
  categoriaId.value = categorieFiltrate.value[0]?.id || ''
  iva.value = ''
  // passando a entrata, "Comune" non esiste: si torna su una persona
  if (tipo.value === 'guadagno' && pagatoreTipo.value === 'comune') {
    pagatoreTipo.value = 'membro'
    chiPaga.value = members.value[0]?.user_id || ''
  }
})

// "Comune" come pagatore ha senso solo sulle spese condivise: se si passa a privata
// mentre era selezionato, si torna su un pagatore persona
watch(ambito, (nuovo) => {
  if (nuovo === 'privata' && pagatoreTipo.value === 'comune') {
    pagatoreTipo.value = 'membro'
    chiPaga.value = members.value[0]?.user_id || ''
  }
  if (nuovo === 'privata' && !perChi.value) {
    perChi.value = chiPaga.value || members.value[0]?.user_id || ''
  }
})

// IVA contenuta in un importo lordo: importo × 22 / 122
function calcolaIva22() {
  const amt = parseFloat(importo.value.replace(',', '.').replace(/[^0-9.]/g, ''))
  if (!amt || amt <= 0) { error.value = "Inserisci prima l'importo"; return }
  error.value = ''
  iva.value = (Math.round((amt * 22 / 122) * 100) / 100).toFixed(2).replace('.', ',')
}

async function submit() {
  const amt = parseFloat(importo.value.replace(',', '.').replace(/[^0-9.]/g, ''))
  if (!amt || amt <= 0) { error.value = 'Importo non valido'; return }
  if (pagatoreTipo.value === 'membro' && !chiPaga.value) { error.value = tipo.value === 'guadagno' ? 'Seleziona chi ha guadagnato' : 'Seleziona chi ha pagato'; return }
  if (!categoriaId.value) { error.value = 'Seleziona una categoria'; return }

  let ivaVal = 0
  if (tipo.value === 'guadagno' && iva.value.trim() !== '') {
    ivaVal = parseFloat(iva.value.replace(',', '.').replace(/[^0-9.]/g, ''))
    if (isNaN(ivaVal) || ivaVal < 0) { error.value = 'IVA non valida'; return }
    if (ivaVal > amt) { error.value = "L'IVA non può superare l'importo"; return }
  }

  loading.value = true
  error.value = ''

  const { data: { session } } = await supabase.auth.getSession()

  try {
    if (tipo.value === 'spesa') {
      // spesa_per: 'comune' se condivisa, beneficiario esplicito se privata
      const spesaPerValue = members.value.length === 1
        ? members.value[0].user_id
        : ambito.value === 'condivisa'
          ? 'comune'
          : perChi.value

      const { error: err } = await supabase.from('spese').insert({
        household_id: household.value.id,
        data: data.value,
        importo: amt,
        categoria_id: categoriaId.value,
        pagatore_tipo: pagatoreTipo.value,
        chi_paga: pagatoreTipo.value === 'membro' ? chiPaga.value : null,
        ambito: ambito.value,
        rivelata: false,
        spesa_per: spesaPerValue,
        descrizione: descrizione.value,
        created_by: session?.user.id
      } as any)
      if (err) throw err
    } else {
      const { error: err } = await supabase.from('guadagni').insert({
        household_id: household.value.id,
        data: data.value,
        importo: amt,
        iva: ivaVal,
        categoria_id: categoriaId.value,
        chi_guadagna: chiPaga.value,
        descrizione: descrizione.value,
        created_by: session?.user.id
      } as any)
      if (err) throw err
    }

    router.push('/')
  } catch (e: any) {
    error.value = e.message
  }
  loading.value = false
}
</script>
