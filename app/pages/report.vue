<template>
  <div class="min-h-screen app-bg text-ink font-sans pb-40">
    <div class="max-w-md mx-auto px-4 pt-6 flex flex-col gap-4">
      <h1 class="font-display text-3xl px-1">Report</h1>

      <div v-if="loading" class="font-label text-[11px] uppercase tracking-[0.18em] text-mute">Caricamento…</div>
      <div v-else-if="!household" class="text-mute text-sm">Nessuna casa trovata.</div>

      <template v-else>
        <!-- filtri: una riga sopra tutto, valgono per tutto -->
        <div class="flex flex-wrap items-center gap-2">
          <div v-if="hasPartner" class="flex bg-card shadow-float rounded-full p-1 text-sm">
            <button v-for="v in (['io', 'noi'] as const)" :key="v"
              class="px-4 py-1.5 rounded-full"
              :class="vista === v ? 'bg-nav text-navfg font-medium' : 'text-mute'"
              @click="vista = v">{{ v === 'io' ? 'Io' : 'Noi' }}</button>
          </div>
          <div class="flex items-center gap-1 text-sm ml-auto bg-card shadow-float rounded-full px-1">
            <button class="h-9 w-9 rounded-full text-mute" aria-label="Mese precedente" @click="prevMese">‹</button>
            <span class="min-w-[7.5rem] text-center">{{ meseLabel }}</span>
            <button class="h-9 w-9 rounded-full text-mute" aria-label="Mese successivo" @click="nextMese">›</button>
          </div>
        </div>
        <div class="flex gap-2 text-xs">
          <button v-for="r in [6, 12]" :key="r" class="px-3.5 py-1.5 rounded-full"
            :class="range === r ? 'bg-nav text-navfg' : 'bg-card border border-line text-mute'"
            @click="range = r">Ultimi {{ r }} mesi</button>
        </div>

        <!-- KPI Io -->
        <div v-if="vista === 'io'" class="grid grid-cols-3 gap-2">
          <div v-for="k in kpiIo" :key="k.label" class="bg-card rounded-[24px] shadow-float px-3 py-3.5">
            <div class="font-label text-[10px] uppercase tracking-[0.14em] text-mute flex items-center gap-1.5">
              <span v-if="k.dot" class="h-1.5 w-1.5 rounded-full shrink-0" :style="{ background: k.dot }" />
              {{ k.label }}
            </div>
            <div class="font-display text-[22px] leading-none mt-2 tabular-nums">{{ k.valore }}</div>
          </div>
        </div>

        <!-- KPI Noi -->
        <div v-else class="grid grid-cols-3 gap-2">
          <div class="bg-card rounded-[24px] shadow-float px-3 py-3.5" :class="quote.length ? '' : 'col-span-3'">
            <div class="font-label text-[10px] uppercase tracking-[0.14em] text-mute">Spesa condivisa</div>
            <div class="font-display text-[22px] leading-none mt-2 tabular-nums">{{ eur(noiMese.condivisa) }}</div>
          </div>
          <div v-for="q in quote" :key="q.id" class="bg-card rounded-[24px] shadow-float px-3 py-3.5">
            <div class="font-label text-[10px] uppercase tracking-[0.14em] text-mute truncate">Quota {{ q.nome }}</div>
            <div class="font-display text-[22px] leading-none mt-2 tabular-nums">{{ eur(q.valore) }}</div>
          </div>
        </div>

        <!-- Grafico: serie temporale -->
        <div class="bg-card rounded-[28px] shadow-float p-5">
          <h2 class="font-display text-xl mb-3">
            {{ vista === 'io' ? 'Entrate e uscite' : 'Spesa condivisa' }}
          </h2>
          <BarChartColumns
            :titolo="vista === 'io' ? 'Entrate e uscite per mese' : 'Spesa condivisa per mese'"
            :categorie="etichetteBrevi" :etichette-lunghe="etichetteLunghe" :serie="serieTempo" />
        </div>

        <!-- Grafico: per categoria del mese -->
        <div class="bg-card rounded-[28px] shadow-float p-5">
          <h2 class="font-display text-xl mb-3">Spesa per categoria · {{ meseLabel }}</h2>
          <BarChartRows :serie="serieCat" :righe="righeCat" />
        </div>

        <p v-if="vista === 'io'" class="text-xs text-mute px-2">
          Uscite = spese private pagate da te + la tua quota delle condivise.
          Bilancio = entrate − uscite.
        </p>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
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

onMounted(async () => {
  const { data: { session } } = await supabase.auth.getSession()
  miaId.value = session?.user.id ?? ''
  await loadHousehold()
  if (household.value) {
    const hid = household.value.id
    const [s, g, p] = await Promise.all([
      supabase.from('spese').select('*, categories(name, icon)').eq('household_id', hid),
      (supabase as any).from('guadagni').select('importo, data, chi_guadagna').eq('household_id', hid),
      (supabase as any).from('divisione_percentuali')
        .select('user_id, categoria_id, percentuale, decorrenza').eq('household_id', hid)
    ])
    spese.value = (s.data as any[]) ?? []
    guadagni.value = g.data ?? []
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

// aggregati per mese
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
  // le entrate stanno nella tabella guadagni
  for (const g of guadagni.value) {
    if (g.chi_guadagna === miaId.value) get(chiave(g.data)).ent += Number(g.importo)
  }
  return m
})
const mese = (k: number): Mese => perMese.value.get(k) ?? { ent: 0, usc: 0, cond: 0 }

// KPI
const kpiIo = computed(() => {
  const a = mese(viewKey.value)
  return [
    { label: 'Entrate', valore: eur(a.ent), dot: ENTRATE },
    { label: 'Uscite', valore: eur(a.usc), dot: USCITE },
    { label: 'Bilancio', valore: eurSegno(a.ent - a.usc), dot: '' }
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

// serie temporale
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

// per categoria (mese visualizzato): top 8 + "Altre"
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
