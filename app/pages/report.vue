<template>
  <div class="min-h-screen app-bg text-ink font-sans pb-40">
    <div class="flex flex-col gap-[3px] px-2 pt-4">

      <div class="flex items-center justify-between pb-6">
        <h1 class="font-display text-[32px] leading-none">Report</h1>
        <button type="button" aria-label="Indietro" class="h-11 w-11 rounded-full bg-card flex items-center justify-center" @click="router.push('/altro')">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
        </button>
      </div>

      <div v-if="loading" class="p-12 text-center font-label text-[11px] uppercase tracking-[0.18em] text-mute">Caricamento…</div>
      <p v-else-if="!household" class="bg-card rounded-[28px] p-5 text-[14px] text-mute">Nessuna casa trovata.</p>

      <template v-else>
        <!-- mese -->
        <div class="flex items-center justify-between px-3 py-2">
          <button type="button" aria-label="Mese precedente" class="h-10 w-10 flex items-center justify-center" @click="prevMese">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
          </button>
          <span class="font-label text-[13px] uppercase tracking-[0.04em]">{{ meseLabel }}</span>
          <button type="button" aria-label="Mese successivo" class="h-10 w-10 flex items-center justify-center" @click="nextMese">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
          </button>
        </div>

        <!-- Io / Noi -->
        <div v-if="hasPartner" class="flex gap-[3px]">
          <button v-for="v in (['io', 'noi'] as const)" :key="v" type="button"
            class="flex-1 h-[54px] rounded-[20px] text-[14px] uppercase tracking-[0.04em]"
            :class="vista === v ? 'bg-giallo text-black' : 'bg-card text-ink'"
            @click="vista = v">{{ v === 'io' ? 'Io' : 'Noi' }}</button>
        </div>

        <!-- intervallo -->
        <div class="flex gap-[3px]">
          <button v-for="r in [6, 12]" :key="r" type="button"
            class="flex-1 h-[44px] rounded-[20px] text-[13px] uppercase tracking-[0.04em]"
            :class="range === r ? 'bg-giallo text-black' : 'bg-card text-ink'"
            @click="range = r">Ultimi {{ r }} mesi</button>
        </div>

        <!-- KPI Io -->
        <div v-if="vista === 'io'" class="grid grid-cols-3 gap-[3px]">
          <div v-for="k in kpiIo" :key="k.label" class="bg-card rounded-[28px] px-4 py-4 min-w-0">
            <div class="font-label text-[11px] uppercase tracking-[0.04em] text-mute">{{ k.label }}</div>
            <div class="font-display text-[20px] leading-none mt-3 tabular-nums whitespace-nowrap">{{ k.valore }}</div>
          </div>
        </div>

        <!-- KPI Noi -->
        <div v-else class="grid grid-cols-3 gap-[3px]">
          <div class="bg-card rounded-[28px] px-4 py-4 min-w-0" :class="quote.length ? '' : 'col-span-3'">
            <div class="font-label text-[11px] uppercase tracking-[0.04em] text-mute">Condivisa</div>
            <div class="font-display text-[20px] leading-none mt-3 tabular-nums whitespace-nowrap">{{ eur(noiMese.condivisa) }}</div>
          </div>
          <div v-for="q in quote" :key="q.id" class="bg-card rounded-[28px] px-4 py-4 min-w-0">
            <div class="font-label text-[11px] uppercase tracking-[0.04em] text-mute truncate">Quota {{ q.nome }}</div>
            <div class="font-display text-[20px] leading-none mt-3 tabular-nums whitespace-nowrap">{{ eur(q.valore) }}</div>
          </div>
        </div>

        <!-- serie temporale -->
        <section class="bg-card rounded-[28px] p-5">
          <h2 class="font-label text-[13px] uppercase tracking-[0.04em] mb-4">
            {{ vista === 'io' ? 'Entrate e uscite' : 'Spesa condivisa' }}
          </h2>
          <BarChartColumns
            :titolo="vista === 'io' ? 'Entrate e uscite per mese' : 'Spesa condivisa per mese'"
            :categorie="etichetteBrevi" :etichette-lunghe="etichetteLunghe" :serie="serieTempo" />
        </section>

        <!-- per categoria -->
        <section class="bg-card rounded-[28px] p-5">
          <h2 class="font-label text-[13px] uppercase tracking-[0.04em] mb-4">Per categoria · {{ meseLabel }}</h2>
          <BarChartRows :serie="serieCat" :righe="righeCat" />
        </section>

        <p v-if="vista === 'io'" class="text-[13px] text-mute px-3 pt-2">
          Uscite = spese private pagate da te + la tua quota delle condivise. Bilancio = entrate − uscite.
        </p>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient() as any
const router = useRouter()
const { household, members, loadHousehold } = useHousehold()
const { percentualeAllaData } = useSaldo()

// colori dei dati: variabili del tema, cambiano da sole tra chiaro e scuro
const ENTRATE = 'rgb(var(--entrate))'
const USCITE = 'rgb(var(--uscite))'
const CONDIVISA = 'rgb(var(--condivisa))'
const PRIVATA = 'rgb(var(--privata))'

const MESI = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre']
const MESI_BREVI = ['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic']

const loading = ref(true)
const vista = ref<'io' | 'noi'>('io')
const range = ref(6)
const miaId = ref('')
const spese = ref<any[]>([])
const guadagni = ref<any[]>([])
const percentuali = ref<any[]>([])

const hasPartner = computed(() => members.value.length > 1)

const now = new Date()
const viewMonth = ref(now.getMonth())
const viewYear = ref(now.getFullYear())
const meseLabel = computed(() => `${MESI[viewMonth.value] ?? ''} ${viewYear.value}`)
function prevMese() { if (viewMonth.value === 0) { viewMonth.value = 11; viewYear.value-- } else viewMonth.value-- }
function nextMese() { if (viewMonth.value === 11) { viewMonth.value = 0; viewYear.value++ } else viewMonth.value++ }

const eur = (n: number) => '€' + n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const eurSegno = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + eur(Math.abs(n))

// Supabase restituisce al massimo 1000 righe per richiesta: si legge a blocchi
async function leggiTutto(tabella: string, colonne: string, hid: string): Promise<any[]> {
  const righe: any[] = []
  const PAGINA = 1000
  for (let da = 0; ; da += PAGINA) {
    const { data: blocco, error } = await supabase.from(tabella).select(colonne)
      .eq('household_id', hid)
      .order('data', { ascending: false }).order('id')
      .range(da, da + PAGINA - 1)
    if (error || !blocco) break
    righe.push(...blocco)
    if (blocco.length < PAGINA) break
  }
  return righe
}

onMounted(async () => {
  const { data: { session } } = await supabase.auth.getSession()
  miaId.value = session?.user.id ?? ''
  await loadHousehold()
  if (household.value) {
    const hid = household.value.id
    const [s, g, p] = await Promise.all([
      leggiTutto('spese', '*, categories(name, icon)', hid),
      leggiTutto('guadagni', 'id, importo, data, chi_guadagna', hid),
      supabase.from('divisione_percentuali')
        .select('user_id, categoria_id, percentuale, decorrenza').eq('household_id', hid)
    ])
    spese.value = s
    guadagni.value = g
    percentuali.value = p.data ?? []
  }
  loading.value = false
})

// "YYYY-MM-DD" → indice mese assoluto (niente fusi orari)
const chiave = (d: string) => {
  const [y = 0, m = 1] = d.slice(0, 10).split('-').map(Number)
  return y * 12 + (m - 1)
}
const viewKey = computed(() => viewYear.value * 12 + viewMonth.value)

const percDi = (userId: string, s: any): number =>
  members.value.length === 1 ? 100 : percentualeAllaData(percentuali.value, userId, s.categoria_id, s.data)

// valore (€) di una SPESA per l'utente: private pagate da lui + sua quota delle condivise
function quotaSpesa(s: any, userId: string): number {
  if (s.ambito === 'privata') return s.pagatore_tipo === 'membro' && s.chi_paga === userId ? Number(s.importo) : 0
  if (s.ambito === 'condivisa') return Number(s.importo) * (percDi(userId, s) / 100)
  return 0
}

type Mese = { ent: number; usc: number; cond: number }

const perMese = computed(() => {
  const m = new Map<number, Mese>()
  const get = (k: number): Mese => {
    let a = m.get(k)
    if (!a) { a = { ent: 0, usc: 0, cond: 0 }; m.set(k, a) }
    return a
  }
  for (const s of spese.value) {
    const a = get(chiave(s.data))
    a.usc += quotaSpesa(s, miaId.value)
    if (s.ambito === 'condivisa') a.cond += Number(s.importo)
  }
  for (const g of guadagni.value) {
    if (g.chi_guadagna === miaId.value) get(chiave(g.data)).ent += Number(g.importo)
  }
  return m
})
const mese = (k: number): Mese => perMese.value.get(k) ?? { ent: 0, usc: 0, cond: 0 }

const kpiIo = computed(() => {
  const a = mese(viewKey.value)
  return [
    { label: 'Entrate', valore: eur(a.ent) },
    { label: 'Uscite', valore: eur(a.usc) },
    { label: 'Bilancio', valore: eurSegno(a.ent - a.usc) }
  ]
})
const noiMese = computed(() => ({ condivisa: mese(viewKey.value).cond }))
const quote = computed(() => {
  if (members.value.length !== 2) return []
  return members.value.map((mb: any) => {
    let tot = 0
    for (const s of spese.value) {
      if (s.ambito !== 'condivisa' || chiave(s.data) !== viewKey.value) continue
      tot += Number(s.importo) * (percDi(mb.user_id, s) / 100)
    }
    return { id: mb.user_id as string, nome: (mb.display_name || '—') as string, valore: tot }
  })
})

const chiaviRange = computed(() => Array.from({ length: range.value }, (_, i) => viewKey.value - (range.value - 1 - i)))
const etichetteBrevi = computed(() => chiaviRange.value.map(k => MESI_BREVI[k % 12] ?? ''))
const etichetteLunghe = computed(() => chiaviRange.value.map(k => `${MESI[k % 12] ?? ''} ${Math.floor(k / 12)}`))
const serieTempo = computed(() =>
  vista.value === 'io'
    ? [
        { nome: 'Entrate', colore: ENTRATE, valori: chiaviRange.value.map(k => mese(k).ent) },
        { nome: 'Uscite', colore: USCITE, valori: chiaviRange.value.map(k => mese(k).usc) }
      ]
    : [{ nome: 'Spesa condivisa', colore: CONDIVISA, valori: chiaviRange.value.map(k => mese(k).cond) }]
)

const serieCat = computed(() =>
  vista.value === 'io'
    ? [{ nome: 'Condivisa', colore: CONDIVISA }, { nome: 'Privata', colore: PRIVATA }]
    : [{ nome: 'Condivisa', colore: CONDIVISA }]
)

type RigaCat = { id: string; nome: string; icona?: string; valori: number[] }

const righeCat = computed<RigaCat[]>(() => {
  const io = vista.value === 'io'
  const map = new Map<string, RigaCat>()
  for (const s of spese.value) {
    if (chiave(s.data) !== viewKey.value) continue
    const id: string = s.categoria_id ?? 'nessuna'
    let r = map.get(id)
    if (!r) {
      r = {
        id,
        nome: s.categories?.name ?? 'Senza categoria',
        icona: s.categories?.icon ?? '',
        valori: io ? [0, 0] : [0]
      }
      map.set(id, r)
    }
    if (io) {
      const v = quotaSpesa(s, miaId.value)
      const idx = s.ambito === 'condivisa' ? 0 : 1
      r.valori[idx] = (r.valori[idx] ?? 0) + v
    } else if (s.ambito === 'condivisa') {
      r.valori[0] = (r.valori[0] ?? 0) + Number(s.importo)
    }
  }
  const tot = (r: RigaCat) => r.valori.reduce((a, b) => a + b, 0)
  const tutte = [...map.values()].filter(r => tot(r) > 0).sort((a, b) => tot(b) - tot(a))
  const top = tutte.slice(0, 8)
  const resto = tutte.slice(8)
  if (resto.length) {
    const altre: RigaCat = { id: 'altre', nome: 'Altre', icona: '…', valori: (io ? [0, 0] : [0]) }
    for (const r of resto) r.valori.forEach((v, j) => { altre.valori[j] = (altre.valori[j] ?? 0) + v })
    top.push(altre)
  }
  return top
})
</script>
