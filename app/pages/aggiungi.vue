<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">
    <div class="flex flex-col gap-3 px-3 pt-4">

      <!-- intestazione -->
      <div class="flex items-center justify-between pb-3">
        <h1 class="titolo text-[44px] pt-1">Aggiungi</h1>
        <button type="button" aria-label="Chiudi"
          class="h-11 w-11 rounded-full bg-surface  flex items-center justify-center"
          @click="router.push('/')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>

      <!-- tipo -->
      <div class="grid grid-cols-2 gap-2" role="group" aria-label="Tipo">
        <button type="button" :aria-pressed="tipo === 'spesa'"
          :class="tipo === 'spesa' ? 'bg-primary text-primary-fg' : 'bg-surface text-fg border border-border'"
          class="h-12 rounded-full text-[15px] font-medium" @click="tipo = 'spesa'">Uscita</button>
        <button type="button" :aria-pressed="tipo === 'guadagno'"
          :class="tipo === 'guadagno' ? 'bg-primary text-primary-fg' : 'bg-surface text-fg border border-border'"
          class="h-12 rounded-full text-[15px] font-medium" @click="tipo = 'guadagno'">Entrata</button>
      </div>

      <!-- importo -->
      <section class="card p-5">
        <label for="ag-importo" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-3">Importo</label>
        <div class="flex items-center gap-2">
          <span class="font-display text-[32px] text-fg-muted">€</span>
          <input id="ag-importo" v-model="importo" type="text" inputmode="decimal" placeholder="0,00"
            class="bg-transparent text-fg cifra text-[54px] w-full outline-none placeholder:text-fg-muted/40" />
        </div>

        <!-- IVA facoltativa (solo entrate sul conto) -->
        <template v-if="tipo === 'guadagno' && !usaBuoni">
          <button v-if="!mostraIva" type="button" class="mt-4 text-[14px] text-fg-muted underline underline-offset-4"
            @click="mostraIva = true">+ IVA</button>
          <div v-else class="mt-4">
            <label for="ag-iva" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Di cui IVA</label>
            <div class="flex items-center gap-2">
              <input id="ag-iva" v-model="iva" type="text" inputmode="decimal" placeholder="0,00" class="field flex-1 min-w-0" />
              <button type="button" class="btn-secondary shrink-0" @click="calcolaIva22">22%</button>
            </div>
            <p class="mt-2 text-[13px] text-fg-muted">
              Se l'importo è quello lordo della fattura, "22%" calcola la parte di IVA. Lascia vuoto se non c'è IVA.
            </p>
          </div>
        </template>
      </section>

      <!-- per chi è (solo uscite, solo se più di un membro) -->
      <section v-if="tipo === 'spesa' && members.length > 1" class="card p-5">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-3">Per chi è</div>
        <div class="grid gap-2" :style="{ gridTemplateColumns: `repeat(${members.length + 1}, minmax(0, 1fr))` }">
          <button type="button" :aria-pressed="perChi === 'condivisa'"
            :class="perChi === 'condivisa' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
            class="rounded-full py-3 text-[14px] font-medium truncate px-2" @click="perChi = 'condivisa'">Condivisa</button>
          <button v-for="m in membriOrdinati" :key="m.user_id" type="button" :aria-pressed="perChi === m.user_id"
            :class="perChi === m.user_id ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
            class="rounded-full py-3 text-[14px] font-medium truncate px-2"
            @click="perChi = m.user_id">{{ m.user_id === miaId ? 'Per me' : 'Per ' + m.display_name }}</button>
        </div>
      </section>

      <!-- chi paga / chi ha guadagnato (solo se più di un membro) -->
      <section v-if="members.length > 1" class="card p-5">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-3">
          {{ tipo === 'guadagno' ? 'Chi ha guadagnato' : 'Chi ha pagato' }}
        </div>
        <div class="grid gap-2" :style="{ gridTemplateColumns: `repeat(${colonnePagatore}, minmax(0, 1fr))` }">
          <button v-for="m in membriOrdinati" :key="m.user_id" type="button"
            :aria-pressed="pagatoreTipo === 'membro' && chiPaga === m.user_id"
            :class="pagatoreTipo === 'membro' && chiPaga === m.user_id ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
            class="rounded-full py-3 text-[14px] font-medium truncate px-3"
            @click="pagatoreTipo = 'membro'; chiPaga = m.user_id">{{ m.user_id === miaId ? 'Io' : m.display_name }}</button>
          <button v-if="mostraComune" type="button" :aria-pressed="pagatoreTipo === 'comune'"
            :class="pagatoreTipo === 'comune' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
            class="rounded-full py-3 text-[14px] font-medium"
            @click="pagatoreTipo = 'comune'; chiPaga = ''">Conto comune</button>
        </div>
      </section>

      <!-- su quale conto: solo se hai i buoni pasto e il pagatore sei tu -->
      <section v-if="puoBuoni" class="card p-5">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-3">
          {{ tipo === 'guadagno' ? 'Va su' : 'Pagata con' }}
        </div>
        <div class="grid grid-cols-2 gap-2" role="group">
          <button type="button" :aria-pressed="!usaBuoni"
            :class="!usaBuoni ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
            class="rounded-full py-3 text-[14px] font-medium" @click="usaBuoni = false">Conto</button>
          <button type="button" :aria-pressed="usaBuoni"
            :class="usaBuoni ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
            class="rounded-full py-3 text-[14px] font-medium" @click="usaBuoni = true">Buoni pasto</button>
        </div>
        <p v-if="usaBuoni" class="mt-3 text-[13px] text-fg-muted">
          {{ tipo === 'guadagno'
            ? 'Aumenta il saldo dei buoni, non quello del conto day by day.'
            : 'Scala il saldo dei buoni, non quello del conto day by day. Per il saldo con il partner conta come pagata da te.' }}
        </p>
      </section>

      <!-- categoria -->
      <section class="card p-5">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-3">Categoria</div>
        <div class="flex flex-wrap gap-2">
          <button v-for="c in categorieFiltrate" :key="c.id" type="button" :aria-pressed="categoriaId === c.id"
            :class="categoriaId === c.id ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
            class="rounded-full pl-1.5 pr-4 py-1.5 text-[14px] inline-flex items-center gap-2"
            @click="categoriaId = c.id"><span class="chip-ico"><IconaCategoria :nome="c.name" :emoji="c.icon" :entrata="tipo === 'guadagno'" :size="28" /></span>{{ c.name }}</button>
        </div>
      </section>

      <!-- descrizione -->
      <section class="card p-5">
        <label for="ag-desc" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-3">Descrizione</label>
        <input id="ag-desc" v-model="descrizione" type="text" placeholder="es. cena da Mario, stipendio…" class="field" />
      </section>

      <!-- data -->
      <section class="card p-5">
        <label for="ag-data" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-3">Data</label>
        <input id="ag-data" v-model="data" type="date" class="field" />
      </section>

      <!-- ripeti ogni mese (non con i buoni: le ricorrenze vanno sempre sul day by day) -->
      <section v-if="!usaBuoni" class="card p-5">
        <label class="flex items-center justify-between gap-4 cursor-pointer">
          <span>
            <span class="block text-[15px]">Ripeti ogni mese</span>
            <span class="block text-[13px] text-fg-muted">Il {{ giornoRipetizione }} di ogni mese, in automatico</span>
          </span>
          <input v-model="ripeti" type="checkbox" class="h-6 w-6 shrink-0 accent-[rgb(var(--primary))]" />
        </label>
      </section>

      <p v-if="error" class="text-[14px] flex items-center gap-2 px-1 py-1">
        <span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ error }}
      </p>

      <button type="button" :disabled="loading" class="btn-primary h-14 w-full mt-1" @click="submit">
        {{ loading ? 'Salvataggio…' : tipo === 'guadagno' ? 'Aggiungi entrata' : 'Aggiungi spesa' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

import { useRicorrenti } from '~/composables/useRicorrenti'

const supabase = useSupabaseClient()
const router = useRouter()
const { members, household, loadHousehold } = useHousehold()

const tipo = ref<'spesa' | 'guadagno'>('spesa')
const importo = ref('')
const iva = ref('')
const mostraIva = ref(false)
const miaId = ref('')
const pagatoreTipo = ref<'membro' | 'comune'>('membro')
const chiPaga = ref('')
// 'condivisa' oppure l'id della persona per cui è la spesa
const perChi = ref<string>('condivisa')
const categoriaId = ref('')
const descrizione = ref('')
// data locale (toISOString dà la data UTC: tra mezzanotte e le 2 in Italia risultava ieri)
const data = ref(new Date().toLocaleDateString('sv-SE'))
const loading = ref(false)
const error = ref('')

const { dopo, genera } = useRicorrenti()
const ripeti = ref(false)
const giornoRipetizione = computed(() => Number(data.value.slice(8, 10)) || 1)

const categorie = ref<any[]>([])

// conto buoni pasto (se l'hai creato dalla Home)
const contoBuoni = ref<any>(null)
const usaBuoni = ref(false)

// tu per primo, poi gli altri
const membriOrdinati = computed(() =>
  [...members.value].sort((a: any, b: any) =>
    (a.user_id === miaId.value ? 0 : 1) - (b.user_id === miaId.value ? 0 : 1)))

// "Conto comune" solo per le uscite condivise, e solo se la household ce l'ha
const mostraComune = computed(() =>
  tipo.value === 'spesa' && !!household.value?.has_conto_comune && perChi.value === 'condivisa')

const colonnePagatore = computed(() => mostraComune.value ? members.value.length + 1 : members.value.length)

const categorieFiltrate = computed(() =>
  categorie.value.filter(c => c.type === tipo.value && !c.is_hidden)
)

// i buoni sono tuoi: l'opzione c'è solo se il pagatore sei tu
const puoBuoni = computed(() =>
  !!contoBuoni.value && pagatoreTipo.value === 'membro' && chiPaga.value === miaId.value)

onMounted(async () => {
  await loadHousehold()
  const { data: { session } } = await supabase.auth.getSession()
  miaId.value = session?.user.id || ''

  // chi paga parte da te (se non sei tra i membri, dal primo)
  chiPaga.value = members.value.some((m: any) => m.user_id === miaId.value)
    ? miaId.value
    : (members.value[0]?.user_id || '')

  const { data: cats } = await supabase
    .from('categories')
    .select('*')
    .eq('household_id', household.value?.id) as any
  categorie.value = cats || []
  if (categorieFiltrate.value.length > 0) categoriaId.value = categorieFiltrate.value[0].id

  // se la tabella o la colonna non ci sono ancora, il form funziona lo stesso senza l'opzione buoni
  try {
    const { data: cb } = await (supabase as any).from('conti').select('id')
      .eq('household_id', household.value?.id).eq('user_id', miaId.value).eq('tipo', 'buoni').maybeSingle()
    contoBuoni.value = cb ?? null
  } catch {
    contoBuoni.value = null
  }
})

function tornaAPersona() {
  if (pagatoreTipo.value === 'comune') {
    pagatoreTipo.value = 'membro'
    chiPaga.value = miaId.value || members.value[0]?.user_id || ''
  }
}

watch(tipo, (nuovo) => {
  categoriaId.value = categorieFiltrate.value[0]?.id || ''
  iva.value = ''
  mostraIva.value = false
  usaBuoni.value = false
  if (nuovo === 'guadagno') tornaAPersona()
})

// il conto comune ha senso solo per le spese condivise
watch(perChi, (nuovo) => {
  if (nuovo !== 'condivisa') tornaAPersona()
})

// se il pagatore non sei più tu, i buoni non valgono
watch(puoBuoni, (v) => { if (!v) usaBuoni.value = false })
watch(usaBuoni, (v) => { if (v) { ripeti.value = false; iva.value = ''; mostraIva.value = false } })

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
  if (pagatoreTipo.value === 'membro' && !chiPaga.value) {
    error.value = tipo.value === 'guadagno' ? 'Seleziona chi ha guadagnato' : 'Seleziona chi ha pagato'
    return
  }
  if (!categoriaId.value) { error.value = 'Seleziona una categoria'; return }

  let ivaVal = 0
  if (tipo.value === 'guadagno' && !usaBuoni.value && iva.value.trim() !== '') {
    ivaVal = parseFloat(iva.value.replace(',', '.').replace(/[^0-9.]/g, ''))
    if (isNaN(ivaVal) || ivaVal < 0) { error.value = 'IVA non valida'; return }
    if (ivaVal > amt) { error.value = "L'IVA non può superare l'importo"; return }
  }

  loading.value = true
  error.value = ''

  const { data: { session } } = await supabase.auth.getSession()

  // stessi valori di sempre: condivisa → spesa_per 'comune'; per una persona → privata con beneficiario
  const condivisa = members.value.length === 1 || perChi.value === 'condivisa'
  const spesaPerValue = members.value.length === 1
    ? members.value[0].user_id
    : condivisa ? 'comune' : perChi.value

  // senza conto_id il movimento è del day by day; la colonna si scrive solo con i buoni
  const suBuoni = usaBuoni.value && !!contoBuoni.value
  const contoCampo = suBuoni ? { conto_id: contoBuoni.value.id } : {}

  try {
    if (tipo.value === 'spesa') {
      const { error: err } = await supabase.from('spese').insert({
        household_id: household.value.id,
        data: data.value,
        importo: amt,
        categoria_id: categoriaId.value,
        pagatore_tipo: pagatoreTipo.value,
        chi_paga: pagatoreTipo.value === 'membro' ? chiPaga.value : null,
        ambito: condivisa ? 'condivisa' : 'privata',
        rivelata: false,
        spesa_per: spesaPerValue,
        descrizione: descrizione.value,
        created_by: session?.user.id,
        ...contoCampo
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
        created_by: session?.user.id,
        ...contoCampo
      } as any)
      if (err) throw err
    }

    if (ripeti.value && !suBuoni) {
      const giorno = giornoRipetizione.value
      const { error: errR } = await supabase.from('ricorrenti').insert({
        household_id: household.value.id,
        tipo: tipo.value,
        importo: amt,
        iva: tipo.value === 'guadagno' ? ivaVal : 0,
        categoria_id: categoriaId.value,
        descrizione: descrizione.value,
        giorno,
        prossima: dopo(data.value, giorno),
        pagatore_tipo: tipo.value === 'spesa' ? pagatoreTipo.value : 'membro',
        chi_paga: tipo.value === 'spesa' && pagatoreTipo.value === 'comune' ? null : chiPaga.value,
        ambito: tipo.value === 'spesa' ? (condivisa ? 'condivisa' : 'privata') : null,
        spesa_per: tipo.value === 'spesa' ? spesaPerValue : null,
        created_by: session?.user.id
      } as any)
      if (errR) {
        error.value = `Salvata, ma non sono riuscita a renderla ricorrente: ${errR.message}. Non reinviarla: è già registrata.`
        loading.value = false
        return
      }
      await genera(household.value.id)
    }

    router.push('/')
  } catch (e: any) {
    error.value = e.message
  }
  loading.value = false
}
</script>
