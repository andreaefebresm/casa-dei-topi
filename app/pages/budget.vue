<template>
  <div class="min-h-screen app-bg text-ink font-sans pb-40">

    <div v-if="loading || !pronto" class="flex items-center justify-center p-12">
      <div class="font-label text-[11px] uppercase tracking-[0.18em] text-mute">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-[3px] px-2 pt-4">

      <AppHeader title="Budget" indietro="/impostazioni" />

      <!-- mese + Io/Noi -->
      <div class="flex items-center justify-between gap-3">
        <div class="flex flex-1 items-center justify-between">
          <button type="button" aria-label="Mese precedente" class="h-11 w-11 flex items-center justify-center" @click="prevMese">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
          </button>
          <span class="font-label text-[13px] uppercase tracking-[0.08em]">{{ meseLabel }}</span>
          <button type="button" aria-label="Mese successivo" class="h-11 w-11 flex items-center justify-center" @click="nextMese">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </button>
        </div>
        <div v-if="members.length > 1" class="flex gap-[3px]" role="group" aria-label="Vista">
          <button v-for="o in OPZIONI" :key="o.v" type="button" :aria-pressed="modo === o.v"
            class="h-[54px] min-w-[54px] px-4 rounded-full text-[15px]"
            :class="modo === o.v ? 'bg-primary text-primary-fg' : 'card text-ink'"
            @click="cambiaModo(o.v)">{{ o.l }}</button>
        </div>
      </div>

      <!-- riepilogo -->
      <section class="blocco-lime">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">{{ modo === 'io' ? 'Il mio budget' : 'Budget comune' }}</div>
        <div class="cifra text-[50px] mt-5 whitespace-nowrap">{{ eur0(budgetTot) }}</div>
        <p class="mt-4 text-[14px]">
          Speso {{ eur0(spesoTot) }}<template v-if="budgetTot > 0">
            · {{ budgetTot - spesoTot < 0 ? 'oltre di' : 'resta' }} {{ eur0(Math.abs(budgetTot - spesoTot)) }}</template>
        </p>
        <p class="mt-1 text-[13px] text-mute">
          {{ modo === 'io'
            ? 'Spese private pagate da te + la tua quota delle condivise. Lo vedi solo tu.'
            : 'Tutte le spese condivise del mese. Lo vedete entrambi.' }}
        </p>
      </section>

      <!-- budget suggerito -->
      <section class="card p-5 flex flex-col gap-4">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">Budget suggerito</div>
        <p class="text-mute text-[14px]">
          {{ modo === 'io'
            ? 'Parte dalle tue entrate nette e dalle tue spese medie degli ultimi mesi. Lo puoi sempre modificare.'
            : 'Parte dalla media delle vostre spese condivise degli ultimi mesi. Lo potete sempre modificare.' }}
        </p>

        <div v-if="modo === 'io' && categorieGuadagno.length">
          <div class="text-mute text-[13px] mb-2">Entrate da considerare</div>
          <div class="flex flex-wrap gap-[3px]">
            <button v-for="c in categorieGuadagno" :key="c.id" type="button" :aria-pressed="entrateSel.includes(c.id)"
              class="rounded-full pl-1.5 pr-4 py-1.5 text-[14px] inline-flex items-center gap-2"
              :class="entrateSel.includes(c.id) ? 'bg-primary text-primary-fg' : 'bg-paper text-ink'"
              @click="toggleEntrata(c.id)"><span class="chip-ico"><IconaCategoria :nome="c.name" :emoji="c.icon" :entrata="true" :size="28" /></span>{{ c.name }}</button>
          </div>
        </div>

        <button type="button" :disabled="suggLoading"
          class="h-14 rounded-full bg-primary text-primary-fg text-[14px] uppercase tracking-[0.08em] disabled:opacity-40"
          @click="calcolaSuggerimento">
          {{ suggLoading ? 'Calcolo…' : sugg ? 'Ricalcola' : 'Calcola il mio budget' }}
        </button>

        <p v-if="suggErr" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ suggErr }}</p>

        <template v-if="sugg">
          <p v-if="sugg.vuoto" class="text-[14px] text-mute">Servono almeno un mese completo di dati per calcolare una media.</p>

          <template v-else>
            <p class="text-[13px] text-mute">Calcolato su {{ sugg.n }} {{ sugg.n === 1 ? 'mese completo' : 'mesi completi' }} (il mese in corso è escluso).</p>

            <div v-if="modo === 'io'" class="flex flex-col gap-2 text-[14px]">
              <div class="flex justify-between"><span class="text-mute">Entrate medie (senza IVA)</span><span>{{ eur0(sugg.imponibile) }}</span></div>
              <div class="flex justify-between">
                <span class="text-mute">Imposte{{ sugg.pct != null ? ` (${String(sugg.pct).replace('.', ',')}%)` : '' }}</span>
                <span>−{{ eur0(sugg.imposte) }}</span>
              </div>
              <div class="flex justify-between"><span class="text-mute">Risparmio mensile</span><span>−{{ eur0(sugg.risparmio) }}</span></div>
              <div class="flex justify-between items-center border-t border-line pt-3 mt-1">
                <span>Tetto di spesa</span>
                <span class="font-display text-[22px]">{{ eur0(sugg.tetto) }}</span>
              </div>
              <div class="flex justify-between"><span class="text-mute">La tua spesa media</span><span>{{ eur0(sugg.mediaSpesa) }}</span></div>
              <p v-if="sugg.pct == null" class="text-[13px] text-mute">
                Non hai ancora indicato le imposte: <NuxtLink to="/impostazioni" class="underline underline-offset-4">impostale qui</NuxtLink> per un calcolo più vicino alla realtà.
              </p>
            </div>
            <div v-else class="flex justify-between text-[14px]">
              <span class="text-mute">Spesa condivisa media</span><span>{{ eur0(sugg.mediaSpesa) }}</span>
            </div>

            <p v-if="modo === 'io' && sugg.tetto <= 0" class="text-[14px]">
              Con questi numeri il tetto di spesa è zero o negativo. Controlla le entrate considerate, le imposte e il risparmio.
            </p>
            <template v-else>
              <p v-if="modo === 'io' && sugg.fattore < 1" class="text-[14px]">
                La tua spesa media supera il tetto di {{ eur0(sugg.mediaSpesa - sugg.tetto) }}. Ho ridotto tutte le categorie dello stesso {{ Math.round((1 - sugg.fattore) * 100) }}%: ritocca dove preferisci.
              </p>
              <p v-else-if="modo === 'io'" class="text-[14px]">
                La tua spesa media sta dentro il tetto, con un margine di {{ eur0(sugg.tetto - sugg.mediaSpesa) }}.
              </p>

              <button v-if="!confermaApplica" type="button"
                class="h-14 rounded-full bg-paper text-ink text-[14px] uppercase tracking-[0.08em]"
                @click="confermaApplica = true">Usa questi budget</button>
              <template v-else>
                <p class="text-[14px]">Sostituisce i budget attuali delle categorie con una spesa media.</p>
                <div class="flex gap-[3px]">
                  <button type="button" class="flex-1 h-14 rounded-full bg-paper text-ink text-[14px] uppercase tracking-[0.08em]" @click="confermaApplica = false">Annulla</button>
                  <button type="button" :disabled="applicando"
                    class="flex-1 h-14 rounded-full bg-primary text-primary-fg text-[14px] uppercase tracking-[0.08em] disabled:opacity-40"
                    @click="applicaSuggerimento">{{ applicando ? 'Salvo…' : 'Conferma' }}</button>
                </div>
              </template>
            </template>
          </template>
        </template>
      </section>

      <!-- categorie -->
      <section class="card px-5 pt-5 pb-2">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">Per categoria</div>
        <p v-if="righeMostrate.length === 0" class="py-6 text-center text-[14px] text-mute">Nessuna categoria con budget o spese questo mese</p>

        <div v-for="(r, i) in righeMostrate" :key="r.id" class="py-3.5"
          :class="i < righeMostrate.length - 1 || righeAltre.length ? 'border-b border-line' : ''">
          <div class="flex items-center gap-3">
            <IconaCategoria :nome="r.name" :emoji="r.icon" :size="44" />
            <div class="flex-1 min-w-0 truncate">{{ r.name }}</div>
            <input :value="bozza[r.id] ?? ''" type="text" inputmode="decimal" placeholder="budget"
              :aria-label="`Budget ${r.name}`"
              class="w-24 bg-paper rounded-full px-4 py-2 text-right text-[14px] text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink"
              @input="bozza[r.id] = ($event.target as HTMLInputElement).value"
              @change="salvaBudget(r.id, uidModo, bozza[r.id])" />
          </div>
          <div class="flex justify-between text-[13px] mt-3">
            <span class="text-mute">Speso €{{ f2(r.speso) }}</span>
            <span v-if="r.budget !== null" class="flex items-center gap-1.5">
              <span v-if="r.budget - r.speso < 0" class="h-2 w-2 rounded-full bg-over" />
              {{ r.budget - r.speso < 0 ? 'Oltre di' : 'Resta' }} €{{ f2(Math.abs(r.budget - r.speso)) }}
            </span>
          </div>
          <div v-if="r.budget !== null && r.budget > 0" class="mt-2 h-2.5 bg-paper rounded-full overflow-hidden">
            <div class="h-full rounded-full" :class="r.speso > r.budget ? 'bg-over' : 'bg-ink'"
              :style="{ width: Math.min(100, (r.speso / r.budget) * 100) + '%' }" />
          </div>
        </div>

        <button v-if="righeAltre.length" type="button" class="w-full py-4 text-[14px] text-mute underline underline-offset-4"
          @click="mostraAltre = !mostraAltre">
          {{ mostraAltre ? 'Nascondi le altre categorie' : `Altre categorie (${righeAltre.length})` }}
        </button>
      </section>

      <!-- tasse e risparmio -->
      <section v-if="righeFuori.length" class="card p-5">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">A parte</div>
        <p class="text-mute text-[14px] mt-2">
          {{ righeFuori.join(' e ') }} non rientrano nel budget: si gestiscono con l'accantonamento e il risparmio mensile, in
          <NuxtLink to="/impostazioni" class="underline underline-offset-4">Impostazioni</NuxtLink>.
        </p>
      </section>

      <p v-if="errore" class="text-[14px] flex items-center gap-2 px-3 py-3">
        <span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ errore }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient() as any
const { household, members, loading, loadHousehold } = useHousehold()
const { percentualeAllaData } = useSaldo()

const f0 = (n: number) => Math.round(n).toLocaleString('it-IT')
const f2 = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const eur0 = (n: number) => `${n < 0 ? '−' : ''}€${f0(Math.abs(n))}`
const pad = (n: number) => String(n).padStart(2, '0')

const MESI = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre']
const OPZIONI = [{ v: 'io', l: 'Io' }, { v: 'noi', l: 'Noi' }] as const
type Modo = 'io' | 'noi'

const now = new Date()
const viewMonth = ref(now.getMonth())
const viewYear = ref(now.getFullYear())
const meseLabel = computed(() => `${MESI[viewMonth.value]} ${viewYear.value}`)

function prevMese() {
  if (viewMonth.value === 0) { viewMonth.value = 11; viewYear.value-- } else viewMonth.value--
}
function nextMese() {
  if (viewMonth.value === 11) { viewMonth.value = 0; viewYear.value++ } else viewMonth.value++
}

const pronto = ref(false)
const errore = ref('')
const mioId = ref('')
const modo = ref<Modo>('noi')
const categorie = ref<any[]>([])
const categorieGuadagno = ref<any[]>([])
const spese = ref<any[]>([])
const percentuali = ref<any[]>([])
const budgetRows = ref<any[]>([])
const bozzaMio = reactive<Record<string, string>>({})
const bozzaComune = reactive<Record<string, string>>({})
const mostraAltre = ref(false)

const bozza = computed(() => (modo.value === 'io' ? bozzaMio : bozzaComune))
const uidModo = computed<string | null>(() => (modo.value === 'io' ? mioId.value : null))

function cambiaModo(m: Modo) {
  modo.value = m
  sugg.value = null
  confermaApplica.value = false
  try { localStorage.setItem('homeModo', m) } catch { /* ignora */ }
}

const budgetDi = (catId: string, userId: string | null) => {
  const r = budgetRows.value.find(b => b.categoria_id === catId && (userId ? b.user_id === userId : b.user_id === null))
  return r ? Number(r.importo) : null
}

// ---------- righe per categoria (mese visualizzato) ----------
function costruisciRighe(m: Modo) {
  const righe = categorie.value.map(c => {
    let speso = 0
    for (const s of spese.value) {
      if (s.categoria_id !== c.id) continue
      if (m === 'noi') {
        if (s.ambito === 'condivisa') speso += Number(s.importo)
      } else if (s.ambito === 'privata') {
        if (s.chi_paga === mioId.value) speso += Number(s.importo)
      } else if (s.ambito === 'condivisa') {
        const perc = members.value.length < 2
          ? 100
          : percentualeAllaData(percentuali.value, mioId.value, c.id, s.data)
        speso += Number(s.importo) * (perc / 100)
      }
    }
    const budget = budgetDi(c.id, m === 'io' ? mioId.value : null)
    return { id: c.id as string, name: c.name as string, icon: c.icon as string, speso, budget, fuori: !!c.escludi_residuo }
  })
  return righe.sort((a, b) => a.name.localeCompare(b.name))
}

const righeModo = computed(() => costruisciRighe(modo.value))
const righe = computed(() => righeModo.value.filter(r => !r.fuori))
const righeAttive = computed(() => righe.value.filter(r => r.budget !== null || r.speso > 0))
const righeAltre = computed(() => righe.value.filter(r => r.budget === null && r.speso === 0))
const righeMostrate = computed(() => (mostraAltre.value ? [...righeAttive.value, ...righeAltre.value] : righeAttive.value))
const righeFuori = computed(() => righeModo.value.filter(r => r.fuori).map(r => r.name))

const budgetTot = computed(() => righe.value.reduce((a, r) => a + (r.budget ?? 0), 0))
const spesoTot = computed(() => righe.value.reduce((a, r) => a + r.speso, 0))

// ---------- caricamento ----------
// Supabase restituisce al massimo 1000 righe per richiesta
async function leggiPagine(costruisci: (da: number, a: number) => any): Promise<any[]> {
  const righeLette: any[] = []
  for (let da = 0; ; da += 1000) {
    const { data, error } = await costruisci(da, da + 999)
    if (error || !data) break
    righeLette.push(...data)
    if (data.length < 1000) break
  }
  return righeLette
}

async function carica() {
  if (!household.value) return
  const hid = household.value.id

  let { data: cats, error: errCats } = await supabase.from('categories')
    .select('id, name, icon, type, is_hidden, escludi_residuo').eq('household_id', hid)
  if (errCats) {
    // colonna escludi_residuo non ancora creata: si riprova senza
    ;({ data: cats } = await supabase.from('categories')
      .select('id, name, icon, type, is_hidden').eq('household_id', hid))
  }
  categorie.value = (cats || []).filter((c: any) => c.type === 'spesa' && !c.is_hidden)
  categorieGuadagno.value = (cats || []).filter((c: any) => c.type === 'guadagno' && !c.is_hidden)

  const { data: p } = await supabase.from('divisione_percentuali')
    .select('user_id, categoria_id, percentuale, decorrenza').eq('household_id', hid)
  percentuali.value = p || []

  const { data: b } = await supabase.from('budget').select('*').eq('household_id', hid)
  budgetRows.value = b || []

  for (const c of categorie.value) {
    const mio = budgetDi(c.id, mioId.value)
    const com = budgetDi(c.id, null)
    bozzaMio[c.id] = mio !== null ? String(mio).replace('.', ',') : ''
    bozzaComune[c.id] = com !== null ? String(com).replace('.', ',') : ''
  }

  // entrate considerate nel calcolo: tutte, a meno di una scelta salvata
  if (entrateSel.value.length === 0) {
    let salvate: string[] = []
    try { salvate = JSON.parse(localStorage.getItem('budgetEntrate') || '[]') } catch { /* ignora */ }
    const validi = salvate.filter(id => categorieGuadagno.value.some((c: any) => c.id === id))
    entrateSel.value = validi.length ? validi : categorieGuadagno.value.map((c: any) => c.id)
  }
}

// solo le spese del mese visualizzato
async function caricaSpese() {
  if (!household.value) return
  const da = `${viewYear.value}-${pad(viewMonth.value + 1)}-01`
  const a = viewMonth.value === 11
    ? `${viewYear.value + 1}-01-01`
    : `${viewYear.value}-${pad(viewMonth.value + 2)}-01`
  const { data: s, error } = await supabase.from('spese')
    .select('id, data, importo, categoria_id, ambito, pagatore_tipo, chi_paga')
    .eq('household_id', household.value.id)
    .gte('data', da).lt('data', a)
  if (error) { errore.value = error.message; return }
  spese.value = s || []
}

onMounted(async () => {
  await loadHousehold()
  const { data: { session } } = await supabase.auth.getSession()
  mioId.value = session?.user?.id || ''

  let salvato: string | null = null
  try { salvato = localStorage.getItem('homeModo') } catch { /* ignora */ }
  modo.value = members.value.length < 2 ? 'io' : (salvato === 'io' ? 'io' : 'noi')

  await Promise.all([carica(), caricaSpese()])
  pronto.value = true
})

watch([viewMonth, viewYear], () => { if (pronto.value) caricaSpese() })

// userId null = budget comune. Valore vuoto = rimuove il budget.
async function salvaBudget(categoriaId: string, userId: string | null, valore: string | undefined) {
  errore.value = ''
  const testo = (valore ?? '').trim()
  const esistente = budgetRows.value.find(b =>
    b.categoria_id === categoriaId && (userId ? b.user_id === userId : b.user_id === null))

  if (testo === '') {
    if (esistente) {
      const { error } = await supabase.from('budget').delete().eq('id', esistente.id)
      if (error) { errore.value = error.message; return }
    }
  } else {
    const importo = parseFloat(testo.replace(',', '.').replace(/[^0-9.]/g, ''))
    if (isNaN(importo) || importo < 0) { errore.value = 'Importo non valido'; return }
    if (esistente) {
      const { error } = await supabase.from('budget').update({ importo }).eq('id', esistente.id)
      if (error) { errore.value = error.message; return }
    } else {
      const { error } = await supabase.from('budget').insert({
        household_id: household.value.id, user_id: userId, categoria_id: categoriaId, importo
      })
      if (error) { errore.value = error.message; return }
    }
  }
  await carica()
}

// ---------- budget suggerito ----------
const entrateSel = ref<string[]>([])
const sugg = ref<any>(null)
const suggErr = ref('')
const suggLoading = ref(false)
const confermaApplica = ref(false)
const applicando = ref(false)

function toggleEntrata(id: string) {
  entrateSel.value = entrateSel.value.includes(id)
    ? entrateSel.value.filter(x => x !== id)
    : [...entrateSel.value, id]
  try { localStorage.setItem('budgetEntrate', JSON.stringify(entrateSel.value)) } catch { /* ignora */ }
  sugg.value = null
  confermaApplica.value = false
}

// "YYYY-MM-DD" → indice mese assoluto (niente fusi orari)
const chiave = (d: string) => {
  const [y = 0, m = 1] = d.slice(0, 10).split('-').map(Number)
  return y * 12 + (m - 1)
}
const dataMese = (k: number) => `${Math.floor(k / 12)}-${pad((k % 12) + 1)}-01`
const arrotonda5 = (x: number) => Math.round(x / 5) * 5

async function calcolaSuggerimento() {
  if (!household.value) return
  suggErr.value = ''
  sugg.value = null
  confermaApplica.value = false
  suggLoading.value = true
  try {
    const hid = household.value.id
    const io = modo.value === 'io'
    const cur = now.getFullYear() * 12 + now.getMonth()

    // da quando ci sono dati (per non diluire la media con mesi vuoti)
    const primi: number[] = []
    const { data: e1 } = await supabase.from('spese').select('data')
      .eq('household_id', hid).order('data', { ascending: true }).limit(1)
    if (e1?.[0]) primi.push(chiave(e1[0].data))
    if (io) {
      const { data: e2 } = await supabase.from('guadagni').select('data')
        .eq('household_id', hid).eq('chi_guadagna', mioId.value)
        .order('data', { ascending: true }).limit(1)
      if (e2?.[0]) primi.push(chiave(e2[0].data))
    }
    const primo = primi.length ? Math.min(...primi) : cur
    const inizio = Math.max(cur - 6, primo)
    const n = cur - inizio
    if (n < 1) { sugg.value = { vuoto: true, n: 0, perCat: {}, mediaSpesa: 0 }; return }

    const da = dataMese(inizio)
    const a = dataMese(cur)

    const storico = await leggiPagine((x, y) => supabase.from('spese')
      .select('id, data, importo, categoria_id, ambito, chi_paga')
      .eq('household_id', hid).gte('data', da).lt('data', a)
      .order('id').range(x, y))

    const ammesse = new Set(categorie.value.filter((c: any) => !c.escludi_residuo).map((c: any) => c.id as string))
    const somma: Record<string, number> = {}
    for (const s of storico) {
      if (!s.categoria_id || !ammesse.has(s.categoria_id)) continue
      let q = 0
      if (!io) {
        q = s.ambito === 'condivisa' ? Number(s.importo) : 0
      } else if (s.ambito === 'privata') {
        q = s.chi_paga === mioId.value ? Number(s.importo) : 0
      } else if (s.ambito === 'condivisa') {
        const perc = members.value.length < 2
          ? 100
          : percentualeAllaData(percentuali.value, mioId.value, s.categoria_id, s.data)
        q = Number(s.importo) * (perc / 100)
      }
      if (q !== 0) somma[s.categoria_id] = (somma[s.categoria_id] ?? 0) + q
    }

    const medie: Record<string, number> = {}
    let mediaSpesa = 0
    for (const [id, v] of Object.entries(somma)) {
      const m = v / n
      if (m > 0) { medie[id] = m; mediaSpesa += m }
    }

    // Noi: niente entrate di mezzo, si parte dalla media delle condivise
    if (!io) {
      const perCat: Record<string, number> = {}
      for (const [id, m] of Object.entries(medie)) { const v = arrotonda5(m); if (v > 0) perCat[id] = v }
      sugg.value = { n, perCat, mediaSpesa }
      return
    }

    // Io: entrate nette − risparmio = tetto di spesa
    const { data: me } = await supabase.from('household_members')
      .select('accantonamento_pct, risparmio_mensile')
      .eq('household_id', hid).eq('user_id', mioId.value).maybeSingle()
    const pct: number | null = me?.accantonamento_pct != null ? Number(me.accantonamento_pct) : null
    const risparmio = me?.risparmio_mensile != null ? Number(me.risparmio_mensile) : 0

    const guad = await leggiPagine((x, y) => supabase.from('guadagni')
      .select('id, data, importo, iva, categoria_id')
      .eq('household_id', hid).eq('chi_guadagna', mioId.value)
      .gte('data', da).lt('data', a)
      .order('id').range(x, y))
    let tot = 0
    for (const g of guad) {
      if (!entrateSel.value.includes(g.categoria_id)) continue
      tot += Number(g.importo) - (Number(g.iva) || 0)
    }
    const imponibile = tot / n
    const imposte = imponibile * ((pct ?? 0) / 100)
    const tetto = imponibile - imposte - risparmio
    const fattore = tetto > 0 && mediaSpesa > tetto ? tetto / mediaSpesa : 1

    const perCat: Record<string, number> = {}
    if (tetto > 0) {
      for (const [id, m] of Object.entries(medie)) { const v = arrotonda5(m * fattore); if (v > 0) perCat[id] = v }
    }
    sugg.value = { n, perCat, mediaSpesa, imponibile, pct, imposte, risparmio, tetto, fattore }
  } catch (e: any) {
    suggErr.value = e?.message || 'Non sono riuscita a calcolare il suggerimento'
  } finally {
    suggLoading.value = false
  }
}

async function applicaSuggerimento() {
  if (!sugg.value || !household.value) return
  errore.value = ''
  applicando.value = true
  const hid = household.value.id
  const uid = uidModo.value
  const inserimenti: any[] = []
  const aggiornamenti: Promise<any>[] = []
  for (const [catId, importo] of Object.entries(sugg.value.perCat as Record<string, number>)) {
    const esistente = budgetRows.value.find(b =>
      b.categoria_id === catId && (uid ? b.user_id === uid : b.user_id === null))
    if (esistente) aggiornamenti.push(supabase.from('budget').update({ importo }).eq('id', esistente.id))
    else inserimenti.push({ household_id: hid, user_id: uid, categoria_id: catId, importo })
  }
  const esiti = await Promise.all(aggiornamenti)
  const errAgg = esiti.find((r: any) => r.error)?.error
  if (errAgg) { errore.value = errAgg.message; applicando.value = false; return }
  if (inserimenti.length) {
    const { error } = await supabase.from('budget').insert(inserimenti)
    if (error) { errore.value = error.message; applicando.value = false; return }
  }
  await carica()
  sugg.value = null
  confermaApplica.value = false
  applicando.value = false
}
</script>
