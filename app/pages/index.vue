<template>
  <div class="app-bg min-h-screen text-ink font-sans pb-32">

    <div v-if="loading" class="flex items-center justify-center p-12">
      <div class="text-mute">Caricamento…</div>
    </div>

    <div v-else class="max-w-md mx-auto px-4 pt-5 flex flex-col gap-4">

      <!-- Testata: titolo + switcher Io / Noi -->
      <header class="flex items-center justify-between">
        <span class="font-label text-[11px] uppercase tracking-[0.18em] text-mute pl-1">Casa dei Topi</span>
        <div v-if="hasPartner" class="flex bg-card/80 backdrop-blur rounded-full p-1 text-[13px] shadow-float">
          <button v-for="v in (['io', 'noi'] as const)" :key="v" class="px-4 py-1.5 rounded-full"
            :class="vista === v ? 'bg-nav text-navfg font-medium' : 'text-mute'"
            @click="vista = v; sel = null">{{ v === 'io' ? 'Io' : 'Noi' }}</button>
        </div>
      </header>

      <!-- Mese -->
      <div class="flex items-center justify-center gap-2">
        <button aria-label="Mese precedente" class="w-9 h-9 rounded-full bg-card/80 shadow-float text-mute" @click="prevMese(); sel = null">‹</button>
        <span class="px-4 h-9 rounded-full bg-card/80 shadow-float flex items-center font-label text-[11px] uppercase tracking-[0.18em]">{{ meseLabel }}</span>
        <button aria-label="Mese successivo" class="w-9 h-9 rounded-full bg-card/80 shadow-float text-mute" @click="nextMese(); sel = null">›</button>
      </div>

      <!-- ===================== VISTA IO ===================== -->
      <template v-if="vista === 'io'">

        <section class="rounded-[32px] p-6 shadow-float hero-grad">
          <template v-if="io.budgetTotale > 0">
            <div class="font-label text-[11px] uppercase tracking-[0.18em] text-mute">Residuo del mese</div>
            <div class="font-display leading-none mt-3 flex items-baseline">
              <span class="text-[56px] tracking-tight">{{ io.residuo < 0 ? '−' : '' }}€{{ parti(Math.abs(io.residuo)).i }}</span>
              <span class="text-2xl text-mute ml-0.5">,{{ parti(Math.abs(io.residuo)).d }}</span>
            </div>
            <p class="text-sm text-mute mt-3">
              speso <span class="text-ink font-medium">€{{ f2(io.spesoInBudget) }}</span>
              su <span class="text-ink font-medium">€{{ f2(io.budgetTotale) }}</span> di budget
            </p>

            <div class="relative mt-6 h-4 rounded-full bg-paper/70">
              <div class="absolute inset-y-0 left-0 rounded-full"
                :class="io.spesoInBudget > io.budgetTotale ? 'bg-uscite' : 'bg-ink'"
                :style="{ width: Math.min(100, (io.spesoInBudget / io.budgetTotale) * 100) + '%' }" />
              <div v-if="io.attesoPct !== null" class="absolute -top-1.5 -bottom-1.5 w-[3px] rounded bg-ink/60 ring-2 ring-card/60"
                :style="{ left: io.attesoPct + '%' }" />
            </div>
            <div v-if="io.attesoPct !== null" class="relative mt-2 h-4 font-label text-[10px] uppercase tracking-[0.14em] text-mute">
              <span class="absolute" :style="{ left: io.attesoPct + '%', transform: 'translateX(-50%)' }">Ritmo</span>
            </div>
            <p v-if="io.ritmo !== null" class="text-xs text-mute mt-2">
              <span class="text-ink font-medium">
                {{ io.ritmo > 0.5 ? 'Sopra il ritmo di €' + f2(io.ritmo)
                  : io.ritmo < -0.5 ? 'Sotto il ritmo di €' + f2(Math.abs(io.ritmo))
                  : 'In linea con il ritmo' }}
              </span>
            </p>
            <p v-if="io.fuoriBudget > 0.005" class="text-xs text-mute mt-1">Fuori budget: €{{ f2(io.fuoriBudget) }}</p>
          </template>
          <template v-else>
            <div class="font-label text-[11px] uppercase tracking-[0.18em] text-mute">Speso questo mese</div>
            <div class="font-display leading-none mt-3 flex items-baseline">
              <span class="text-[56px] tracking-tight">€{{ parti(io.totale).i }}</span>
              <span class="text-2xl text-mute ml-0.5">,{{ parti(io.totale).d }}</span>
            </div>
            <p class="text-sm text-mute mt-3">
              <NuxtLink to="/budget" class="text-ink underline">Imposta un budget</NuxtLink> per vedere il residuo.
            </p>
          </template>
        </section>

        <!-- Come si divide: condivisa / privata -->
        <section v-if="hasPartner && io.totale > 0" class="rounded-[28px] bg-card p-5 shadow-float">
          <div class="font-label text-[11px] uppercase tracking-[0.18em] text-mute">Come si divide</div>
          <div class="flex gap-0.5 h-4 mt-3.5">
            <div v-if="io.condivisa > 0" class="bg-condivisa" :class="io.privata > 0 ? 'rounded-l-full' : 'rounded-full'" :style="{ flex: io.condivisa + ' 1 0' }" />
            <div v-if="io.privata > 0" class="bg-privata" :class="io.condivisa > 0 ? 'rounded-r-full' : 'rounded-full'" :style="{ flex: io.privata + ' 1 0' }" />
          </div>
          <div class="flex justify-between mt-3 text-sm">
            <span class="flex items-center gap-2"><i class="w-2.5 h-2.5 rounded-full bg-condivisa inline-block" />Condivisa <b class="font-display font-normal text-base">€{{ f0(io.condivisa) }}</b></span>
            <span class="flex items-center gap-2"><i class="w-2.5 h-2.5 rounded-full bg-privata inline-block" />Privata <b class="font-display font-normal text-base">€{{ f0(io.privata) }}</b></span>
          </div>
        </section>
      </template>

      <!-- ===================== VISTA NOI ===================== -->
      <template v-else>

        <section class="rounded-[32px] p-6 shadow-float hero-grad">
          <div class="font-label text-[11px] uppercase tracking-[0.18em] text-mute">Spesa condivisa</div>
          <div class="font-display leading-none mt-3 flex items-baseline">
            <span class="text-[56px] tracking-tight">€{{ parti(noi.totale).i }}</span>
            <span class="text-2xl text-mute ml-0.5">,{{ parti(noi.totale).d }}</span>
          </div>
          <template v-if="noi.budgetTotale > 0">
            <div class="relative mt-6 h-4 rounded-full bg-paper/70">
              <div class="absolute inset-y-0 left-0 rounded-full"
                :class="noi.spesoInBudget > noi.budgetTotale ? 'bg-uscite' : 'bg-ink'"
                :style="{ width: Math.min(100, (noi.spesoInBudget / noi.budgetTotale) * 100) + '%' }" />
            </div>
            <div class="flex justify-between text-sm mt-3">
              <span class="text-mute">Budget comune €{{ f2(noi.budgetTotale) }}</span>
              <span class="text-ink font-medium">{{ noi.residuo < 0 ? 'Oltre di' : 'Resta' }} €{{ f2(Math.abs(noi.residuo)) }}</span>
            </div>
          </template>
          <p v-else class="text-sm text-mute mt-3">
            <NuxtLink to="/budget" class="text-ink underline">Imposta un budget comune</NuxtLink> per confrontarlo con la spesa.
          </p>
        </section>

        <!-- Saldo reciproco -->
        <section class="flex flex-col gap-2.5">
          <NuxtLink v-for="s in saldoDescrizione" :key="s.da" to="/saldo"
            class="rounded-[24px] bg-card shadow-float px-5 py-4 flex justify-between items-center">
            <div class="text-mute text-sm">
              <span class="text-ink font-medium">{{ s.da }}</span> deve a <span class="text-ink font-medium">{{ s.a }}</span>
            </div>
            <div class="font-display text-2xl">€{{ f2(s.importo) }}</div>
          </NuxtLink>
          <NuxtLink v-if="saldoDescrizione.length === 0" to="/saldo"
            class="rounded-[24px] bg-card shadow-float px-5 py-4 text-center text-mute">
            Siete pari 🎉
          </NuxtLink>
        </section>
      </template>

      <!-- Nuvola di pallini: area ∝ importo. Arancione = oltre il budget della categoria -->
      <section class="rounded-[28px] bg-card p-4 shadow-float">
        <div class="font-label text-[11px] uppercase tracking-[0.18em] text-mute px-1">Dove vanno i soldi</div>

        <div v-if="bolle.length === 0" class="text-mute text-sm text-center py-10">Nessuna spesa in questo mese</div>
        <svg v-else :viewBox="`0 0 ${CW} ${CH}`" class="w-full h-auto block mt-2" role="img" aria-label="Spesa per categoria">
          <defs>
            <radialGradient id="gSand" cx="35%" cy="30%" r="85%">
              <stop offset="0" style="stop-color: rgb(var(--sand-hi))" /><stop offset="1" style="stop-color: rgb(var(--sand))" />
            </radialGradient>
            <radialGradient id="gOver" cx="35%" cy="30%" r="85%">
              <stop offset="0" style="stop-color: rgb(var(--over-hi))" /><stop offset="1" style="stop-color: rgb(var(--over))" />
            </radialGradient>
            <!-- grana: rumore fine ritagliato sul pallino. Scuro nel tema chiaro, chiaro nello scuro (classe .grana) -->
            <filter id="grana" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
              <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.1  0 0 0 0 0.05  0 0 0 0.9 -0.4" result="g" />
              <feComposite in="g" in2="SourceAlpha" operator="in" result="gg" />
              <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="gg" /></feMerge>
            </filter>
            <filter id="granaChiara" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
              <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.95  0 0 0 0 0.92  0 0 0 0 0.85  0 0 0 0.9 -0.55" result="g" />
              <feComposite in="g" in2="SourceAlpha" operator="in" result="gg" />
              <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="gg" /></feMerge>
            </filter>
          </defs>
          <g v-for="b in bolle" :key="b.id" class="cursor-pointer" @click="sel = sel === b.id ? null : b.id">
            <circle :cx="b.x" :cy="b.y" :r="b.r" :fill="b.sopra ? 'url(#gOver)' : 'url(#gSand)'" class="grana" />
            <circle v-if="sel === b.id" :cx="b.x" :cy="b.y" :r="b.r + 2.5" fill="none" class="stroke-ink" stroke-width="1.5" />
            <template v-if="b.r >= 26">
              <text :x="b.x" :y="b.y - 2" text-anchor="middle" font-size="10" letter-spacing="1.2"
                :class="b.sopra ? 'fill-solid' : 'fill-ink'" style="text-transform:uppercase;font-family:var(--font-label)">{{ etichetta(b) }}</text>
              <text :x="b.x" :y="b.y + 15" text-anchor="middle" font-size="16"
                :class="b.sopra ? 'fill-solid' : 'fill-ink'" style="font-family:var(--font-display)">€{{ Math.round(b.v) }}</text>
            </template>
          </g>
        </svg>

        <!-- dettaglio del pallino toccato (funziona anche al tocco, senza hover) -->
        <div v-if="bollaSel" class="mt-2 mx-1 rounded-2xl bg-paper px-4 py-3 flex items-baseline justify-between gap-3">
          <span class="text-[15px]">{{ bollaSel.icona }} {{ bollaSel.nome }}</span>
          <span class="text-right">
            <span class="font-display text-lg">€{{ f2(bollaSel.v) }}</span>
            <span v-if="bollaSel.b !== null" class="block font-label text-[10px] uppercase tracking-[0.14em] text-mute">
              {{ bollaSel.sopra ? 'Oltre di €' + f2((bollaSel.v - bollaSel.b)) : 'Resta €' + f2((bollaSel.b - bollaSel.v)) }} · budget €{{ f0(bollaSel.b) }}
            </span>
          </span>
        </div>
        <div v-else-if="bolle.length" class="px-1 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-label text-[10px] uppercase tracking-[0.14em] text-mute">
          <span>Tocca un pallino</span>
          <span class="flex items-center gap-1.5"><i class="inline-block w-2.5 h-2.5 rounded-full bg-over" />Oltre budget</span>
          <span class="flex items-center gap-1.5"><i class="inline-block w-2.5 h-2.5 rounded-full bg-sand" />Nel budget</span>
        </div>
      </section>

      <!-- Ultime spese -->
      <section>
        <div class="px-1 mb-2 flex items-baseline justify-between">
          <h2 class="font-label text-[11px] uppercase tracking-[0.18em] text-mute">
            {{ vista === 'io' ? 'Ultime spese' : 'Ultime spese condivise' }}
          </h2>
          <NuxtLink to="/transazioni" class="font-label text-[11px] uppercase tracking-[0.18em] text-mute">Tutte →</NuxtLink>
        </div>
        <div v-if="ultime.length === 0" class="text-mute text-center py-4 text-sm">Nessuna spesa</div>
        <ul v-else class="rounded-[28px] bg-card shadow-float px-5 divide-y divide-line">
          <li v-for="s in ultime" :key="s.id" class="py-3.5 flex items-center gap-3">
            <div class="text-xl w-8 h-8 rounded-full bg-paper flex items-center justify-center shrink-0">{{ s.categories?.icon || '📦' }}</div>
            <div class="flex-1 min-w-0">
              <div class="text-[15px] truncate">{{ s.descrizione || s.categories?.name }}</div>
              <div class="font-label text-[10px] uppercase tracking-[0.14em] text-mute mt-0.5">
                {{ formatData(s.data) }}
                <template v-if="vista === 'noi'"> · {{ pagatore(s) }}</template>
                <template v-else-if="hasPartner"> · {{ s.ambito === 'privata' ? 'privata' : 'condivisa' }}</template>
              </div>
            </div>
            <div class="font-display text-lg shrink-0">€{{ f2(Number(s.importo)) }}</div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const { household, members, loading, loadHousehold } = useHousehold()
const { calcola, descrizione, percentualeAllaData } = useSaldo()

const vista = ref<'io' | 'noi'>('io')
const hasPartner = computed(() => members.value.length > 1)

const MESI = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre']
const now = new Date()
const viewMonth = ref(now.getMonth())
const viewYear = ref(now.getFullYear())
const meseLabel = computed(() => `${MESI[viewMonth.value] ?? ''} ${viewYear.value}`)

function prevMese() {
  if (viewMonth.value === 0) { viewMonth.value = 11; viewYear.value-- } else viewMonth.value--
}
function nextMese() {
  if (viewMonth.value === 11) { viewMonth.value = 0; viewYear.value++ } else viewMonth.value++
}

const miaId = ref('')
const spese = ref<any[]>([])
const percentuali = ref<any[]>([])
const budgetRows = ref<any[]>([])
const sel = ref<string | null>(null)

const formatData = (d: string) => new Date(d).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
const pagatore = (s: any) =>
  s.pagatore_tipo === 'comune' ? 'Comune' : (members.value.find(m => m.user_id === s.chi_paga)?.display_name || '—')

const f2 = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const f0 = (n: number) => n.toLocaleString('it-IT', { maximumFractionDigits: 0 })

// 1284.5 -> { i: '1.284', d: '50' }
const parti = (n: number) => {
  const [i = '0', d = '00'] = n.toFixed(2).split('.')
  return { i: Number(i).toLocaleString('it-IT'), d }
}

const speseDelMese = computed(() =>
  spese.value.filter(s => {
    const d = new Date(s.data)
    return d.getMonth() === viewMonth.value && d.getFullYear() === viewYear.value
  })
)

const budgetMap = (userId: string | null) => {
  const m: Record<string, number> = {}
  for (const b of budgetRows.value) {
    if (userId ? b.user_id === userId : b.user_id === null) m[b.categoria_id] = Number(b.importo)
  }
  return m
}

// --- Vista Io: spese private pagate da me + mia quota delle condivise ---
const io = computed(() => {
  const perCat: Record<string, number> = {}
  let totale = 0, condivisa = 0, privata = 0
  for (const s of speseDelMese.value) {
    let v = 0
    if (s.ambito === 'privata') {
      if (s.chi_paga === miaId.value) { v = Number(s.importo); privata += v }
    } else if (s.ambito === 'condivisa') {
      const perc = members.value.length === 1
        ? 100
        : percentualeAllaData(percentuali.value, miaId.value, s.categoria_id, s.data)
      v = Number(s.importo) * (perc / 100)
      condivisa += v
    }
    if (v) { totale += v; perCat[s.categoria_id] = (perCat[s.categoria_id] ?? 0) + v }
  }

  const budget = budgetMap(miaId.value)
  const budgetTotale = Object.values(budget).reduce((a, b) => a + b, 0)
  const spesoInBudget = Object.keys(budget).reduce((a, cat) => a + (perCat[cat] ?? 0), 0)

  // ritmo: solo per il mese in corso
  let ritmo: number | null = null
  let attesoPct: number | null = null
  const inCorso = viewMonth.value === now.getMonth() && viewYear.value === now.getFullYear()
  if (inCorso && budgetTotale > 0) {
    const giorniMese = new Date(viewYear.value, viewMonth.value + 1, 0).getDate()
    attesoPct = (now.getDate() / giorniMese) * 100
    ritmo = spesoInBudget - budgetTotale * (now.getDate() / giorniMese)
  }

  return {
    totale, condivisa, privata, budget, perCat, budgetTotale, spesoInBudget, ritmo, attesoPct,
    residuo: budgetTotale - spesoInBudget,
    fuoriBudget: totale - spesoInBudget
  }
})

// --- Vista Noi: tutte le spese condivise del mese ---
const noi = computed(() => {
  const perCat: Record<string, number> = {}
  let totale = 0
  for (const s of speseDelMese.value) {
    if (s.ambito !== 'condivisa') continue
    totale += Number(s.importo)
    perCat[s.categoria_id] = (perCat[s.categoria_id] ?? 0) + Number(s.importo)
  }
  const budget = budgetMap(null)
  const budgetTotale = Object.values(budget).reduce((a, b) => a + b, 0)
  const spesoInBudget = Object.keys(budget).reduce((a, cat) => a + (perCat[cat] ?? 0), 0)
  return { totale, perCat, budget, budgetTotale, spesoInBudget, residuo: budgetTotale - spesoInBudget }
})

const ultimeMie = computed(() => spese.value.filter(s => s.chi_paga === miaId.value).slice(0, 5))
const ultimeCondivise = computed(() => spese.value.filter(s => s.ambito === 'condivisa').slice(0, 5))
const ultime = computed(() => (vista.value === 'io' ? ultimeMie.value : ultimeCondivise.value))

// --- Nuvola di pallini (circle packing greedy, deterministico) ---
const CW = 326, CH = 250

const catInfo = (id: string) => {
  const s = spese.value.find(x => (x.categoria_id ?? 'nessuna') === id)
  return { nome: s?.categories?.name ?? 'Senza categoria', icona: s?.categories?.icon ?? '' }
}

type Bolla = { id: string; nome: string; icona: string; v: number; b: number | null; sopra: boolean; r: number; x: number; y: number }

const bolle = computed<Bolla[]>(() => {
  const src = vista.value === 'io' ? io.value : noi.value
  const items = Object.entries(src.perCat)
    .filter(([, v]) => v > 0.005)
    .map(([id, v]) => {
      const b = src.budget[id] ?? null
      return { id, ...catInfo(id), v, b, sopra: b !== null && v > b, r: Math.sqrt(v), x: 0, y: 0 } as Bolla
    })
    .sort((a, b) => b.v - a.v)
  if (!items.length) return []

  const placed: Bolla[] = []
  for (const it of items) {
    if (!placed.length) { placed.push(it); continue }
    let pos: { x: number; y: number } | null = null
    for (let t = 0; t < 6000 && !pos; t++) {
      const ang = t * 0.5, rad = 1 + t * 0.35
      const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad * 0.8
      if (placed.every(p => Math.hypot(p.x - x, p.y - y) >= p.r + it.r + 1.2)) pos = { x, y }
    }
    it.x = pos?.x ?? 0; it.y = pos?.y ?? 0
    placed.push(it)
  }
  const minX = Math.min(...placed.map(p => p.x - p.r)), maxX = Math.max(...placed.map(p => p.x + p.r))
  const minY = Math.min(...placed.map(p => p.y - p.r)), maxY = Math.max(...placed.map(p => p.y + p.r))
  const k = Math.min((CW - 8) / (maxX - minX), (CH - 8) / (maxY - minY))
  return placed.map(p => ({
    ...p, r: p.r * k,
    x: (p.x - (minX + maxX) / 2) * k + CW / 2,
    y: (p.y - (minY + maxY) / 2) * k + CH / 2
  }))
})

const bollaSel = computed(() => bolle.value.find(b => b.id === sel.value) ?? null)

const etichetta = (b: { nome: string; r: number }) => {
  const max = Math.floor(b.r / 4.3)
  return b.nome.length > max ? b.nome.slice(0, Math.max(3, max - 1)) + '.' : b.nome
}

// --- Saldo reciproco ---
const saldoDescrizione = ref<any[]>([])

watch([spese, members], async () => {
  if (!household.value || members.value.length < 2) { saldoDescrizione.value = []; return }
  const totals = await calcola(spese.value, members.value, household.value.id)
  saldoDescrizione.value = descrizione(totals, members.value)
}, { deep: true })

async function loadDati() {
  if (!household.value) return
  const hid = household.value.id

  // tutte le spese (anche archiviate): calcola() salta da sola quelle archiviate per il saldo,
  // ma per budget e mese corrente contano
  const { data: s } = await supabase
    .from('spese')
    .select('*, categories(name, icon)')
    .eq('household_id', hid)
    .order('data', { ascending: false }) as any
  spese.value = s || []

  const { data: p } = await (supabase as any).from('divisione_percentuali')
    .select('user_id, categoria_id, percentuale, decorrenza').eq('household_id', hid)
  percentuali.value = p || []

  const { data: b } = await (supabase as any).from('budget').select('*').eq('household_id', hid)
  budgetRows.value = b || []
}

onMounted(async () => {
  await loadHousehold()
  const { data: { session } } = await supabase.auth.getSession()
  miaId.value = session?.user?.id || ''
  await loadDati()
})
</script>
