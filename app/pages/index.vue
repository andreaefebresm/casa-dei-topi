<template>
  <div class="min-h-screen app-bg text-ink font-sans pb-40">

    <div v-if="loading || !pronto" class="flex items-center justify-center p-12">
      <div class="font-label text-[11px] uppercase tracking-[0.18em] text-mute">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-[3px] px-2 pt-4">

      <!-- intestazione -->
      <AppHeader title="Home" />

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
            class="h-[54px] min-w-[54px] px-4 rounded-[20px] text-[15px]"
            :class="modo === o.v ? 'bg-giallo text-black' : 'bg-card text-ink'"
            @click="cambiaModo(o.v)">{{ o.l }}</button>
        </div>
      </div>

      <!-- residuo -->
      <section class="bg-card rounded-[28px] p-5">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">{{ haBudget ? 'Residuo del mese' : 'Speso nel mese' }}</div>
        <div class="font-display leading-none mt-5 whitespace-nowrap" :class="grande.length > 9 ? 'text-[44px]' : 'text-[52px]'">{{ grande }}</div>
        <p class="mt-4 text-[14px]">
          Speso {{ eur0(totaleSpeso) }}<template v-if="haBudget"> su {{ eur0(budgetTot) }}</template>
        </p>
        <p v-if="totaleAParte > 0" class="mt-1 text-[13px] text-mute">
          A parte (tasse e risparmio): {{ eur0(totaleAParte) }}
        </p>
      </section>

      <!-- nessun budget -->
      <section v-if="!haBudget" class="bg-card rounded-[28px] p-5 flex items-center gap-4">
        <div class="flex-1 min-w-0">
          <div class="font-label text-[13px] uppercase tracking-[0.04em]">Budget</div>
          <p class="text-mute text-[14px] mt-2">Con un budget vedi quanto ti resta, non solo quanto hai speso.</p>
        </div>
        <NuxtLink to="/budget"
          class="h-11 px-5 rounded-full bg-ink text-paper text-[13px] uppercase tracking-[0.08em] flex items-center shrink-0">
          Imposta
        </NuxtLink>
      </section>

      <!-- ritmo -->
      <section v-if="haBudget" class="bg-card rounded-[28px] p-5">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">Ritmo</div>
        <div class="relative mt-5 h-6 rounded-full bg-paper" role="img" :aria-label="ritmoTesto">
          <div class="absolute inset-y-0 left-0 rounded-full bg-over" :style="{ width: pctSpeso + '%' }" />
          <div v-if="pctTempo !== null" class="absolute top-1/2 -translate-y-1/2 h-3 w-1 rounded-full"
            :class="pctTempo <= pctSpeso ? 'bg-paper' : 'bg-ink'"
            :style="{ left: `calc(${pctTempo}% - 2px)` }" />
        </div>
        <p class="mt-3 text-[13px] text-mute">{{ ritmoTesto }}</p>
      </section>

      <!-- chi ha messo quanto -->
      <section v-if="modo === 'noi' && members.length > 1" class="bg-card rounded-[28px] p-5">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">Chi ha messo quanto</div>
        <div v-if="totaleCondiviso > 0" class="mt-5">
          <div class="flex gap-[3px] h-7 text-[13px]">
            <div v-for="(p, i) in pagatori" :key="p.id"
              class="flex items-center px-3 text-black overflow-hidden whitespace-nowrap rounded"
              :class="[i === 0 ? 'rounded-l-full' : '', i === pagatori.length - 1 ? 'rounded-r-full' : '']"
              :style="{ flex: Math.max(p.importo, 0.0001), background: p.colore }">
              €{{ f0(p.importo) }}
            </div>
          </div>
          <div class="mt-3 flex gap-5 text-[13px] text-mute">
            <span v-for="p in pagatori" :key="p.id" class="flex items-center gap-2">
              <span class="h-2.5 w-2.5 rounded-full" :style="{ background: p.colore }" />{{ p.nome }}
            </span>
          </div>
        </div>
        <p v-else class="mt-4 text-[14px] text-mute">Nessuna spesa condivisa questo mese.</p>
      </section>

      <!-- dove vanno i soldi -->
      <section class="bg-card rounded-[28px] p-5">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">Dove vanno i soldi</div>
        <p v-if="bolle.length === 0" class="mt-4 text-[14px] text-mute">Nessuna spesa questo mese.</p>
        <template v-else>
          <svg :viewBox="`0 0 ${LARGH} ${altezza}`" class="mt-4 w-full" role="group" aria-label="Spesa per categoria">
            <g v-for="b in bolle" :key="b.id" role="link" tabindex="0" class="cursor-pointer"
              :aria-label="`${b.nome}, ${eur0(b.valore)}${b.over ? ', oltre il budget' : ''}`"
              @click="apriCategoria(b.id)" @keydown.enter="apriCategoria(b.id)">
              <circle :cx="b.x" :cy="b.y" :r="b.r" :fill="b.colore" />
              <text v-if="b.r >= 30" :x="b.x" :y="b.y - 4" text-anchor="middle" fill="#000"
                class="font-label" font-size="10" letter-spacing="1">{{ b.etichetta }}</text>
              <text :x="b.x" :y="b.r >= 30 ? b.y + 18 : b.y + 4" text-anchor="middle" fill="#000"
                class="font-display" :font-size="b.corpo">€{{ f0(b.valore) }}</text>
            </g>
          </svg>
          <div v-if="haOver" class="mt-3 flex items-center gap-2 text-[13px] text-mute">
            <span class="h-2.5 w-2.5 rounded-full bg-over" />Oltre il budget
          </div>
        </template>
      </section>

      <!-- ultime spese -->
      <section class="bg-card rounded-[28px] px-5 pt-5 pb-2">
        <div class="flex items-center justify-between">
          <div class="font-label text-[13px] uppercase tracking-[0.04em]">Ultime spese</div>
          <NuxtLink to="/transazioni" class="text-[13px] underline underline-offset-4">Tutte</NuxtLink>
        </div>
        <p v-if="ultime.length === 0" class="py-4 text-[14px] text-mute">Ancora nessuna spesa.</p>
        <div v-for="(u, i) in ultime" :key="u.id" class="flex items-center gap-3 py-3.5"
          :class="i < ultime.length - 1 ? 'border-b border-line' : ''">
          <div class="h-11 w-11 rounded-full bg-paper flex items-center justify-center text-lg shrink-0">{{ u.icona }}</div>
          <div class="flex-1 min-w-0">
            <div class="truncate">{{ u.titolo }}</div>
            <div class="text-[13px] text-mute truncate">{{ u.sotto }}</div>
          </div>
          <div class="font-display text-[20px] whitespace-nowrap">{{ u.importo }}</div>
        </div>
      </section>

      <p v-if="errore" class="px-1 text-sm flex items-center gap-2">
        <span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ errore }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient() as any
const router = useRouter()
const { household, members, loading, loadHousehold } = useHousehold()
const { percentualeAllaData } = useSaldo()

const f0 = (n: number) => Math.round(n).toLocaleString('it-IT')
const f2 = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const eur0 = (n: number) => `${n < 0 ? '−' : ''}€${f0(Math.abs(n))}`
const eur2 = (n: number) => `${n < 0 ? '−' : ''}€${f2(Math.abs(n))}`
const pad = (n: number) => String(n).padStart(2, '0')

const MESI = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre']
const OPZIONI = [{ v: 'io', l: 'Io' }, { v: 'noi', l: 'Noi' }] as const
type Modo = 'io' | 'noi'

const now = new Date()
const viewMonth = ref(now.getMonth())
const viewYear = ref(now.getFullYear())
const meseLabel = computed(() => `${MESI[viewMonth.value]} ${viewYear.value}`)
const èMeseCorrente = computed(() => viewMonth.value === now.getMonth() && viewYear.value === now.getFullYear())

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
const budgetRows = ref<any[]>([])
const percentuali = ref<any[]>([])
const speseMese = ref<any[]>([])
const recenti = ref<any[]>([])

function cambiaModo(m: Modo) {
  modo.value = m
  try { localStorage.setItem('homeModo', m) } catch { /* ignora */ }
}

// ---------- calcoli (stesse regole di Budget) ----------
const budgetDi = (catId: string, userId: string | null) => {
  const r = budgetRows.value.find((b: any) => b.categoria_id === catId && (userId ? b.user_id === userId : b.user_id === null))
  return r ? Number(r.importo) : null
}

// quota di una spesa nella vista corrente
function quota(s: any): number {
  const imp = Number(s.importo)
  if (modo.value === 'noi') return s.ambito === 'condivisa' ? imp : 0
  if (s.ambito === 'privata') return s.chi_paga === mioId.value ? imp : 0
  const perc = members.value.length < 2
    ? 100
    : percentualeAllaData(percentuali.value, mioId.value, s.categoria_id, s.data)
  return imp * (perc / 100)
}

const spesoPerCategoria = computed(() => {
  const m = new Map<string, number>()
  for (const s of speseMese.value) {
    const q = quota(s)
    if (q === 0) continue
    const k = s.categoria_id || 'none'
    m.set(k, (m.get(k) ?? 0) + q)
  }
  return m
})

// categorie fuori dal Residuo (tasse, risparmio): contano come spese altrove, non qui
const fuoriResiduo = computed(() =>
  new Set(categorie.value.filter((c: any) => c.escludi_residuo).map((c: any) => c.id as string)))

const totaleSpeso = computed(() => {
  let t = 0
  spesoPerCategoria.value.forEach((v, k) => { if (!fuoriResiduo.value.has(k)) t += v })
  return t
})

const totaleAParte = computed(() => {
  let t = 0
  spesoPerCategoria.value.forEach((v, k) => { if (fuoriResiduo.value.has(k)) t += v })
  return t
})

const budgetTot = computed(() => {
  const uid = modo.value === 'io' ? mioId.value : null
  return categorie.value
    .filter((c: any) => !c.escludi_residuo)
    .reduce((a: number, c: any) => a + (budgetDi(c.id, uid) ?? 0), 0)
})
const haBudget = computed(() => budgetTot.value > 0)
const residuo = computed(() => budgetTot.value - totaleSpeso.value)
const grande = computed(() => eur2(haBudget.value ? residuo.value : totaleSpeso.value))

// ---------- ritmo ----------
const pctSpesoReale = computed(() => haBudget.value ? (totaleSpeso.value / budgetTot.value) * 100 : 0)
const pctSpeso = computed(() => Math.max(0, Math.min(100, pctSpesoReale.value)))
const pctTempo = computed<number | null>(() => {
  if (!èMeseCorrente.value) return null
  const giorni = new Date(viewYear.value, viewMonth.value + 1, 0).getDate()
  return Math.min(100, (now.getDate() / giorni) * 100)
})
const ritmoTesto = computed(() =>
  `Speso ${Math.round(pctSpesoReale.value)}% del budget` +
  (pctTempo.value !== null ? ` · mese trascorso ${Math.round(pctTempo.value)}%` : ''))

// ---------- chi ha messo quanto (solo Noi, solo spese condivise) ----------
const totaleCondiviso = computed(() =>
  speseMese.value.filter((s: any) => s.ambito === 'condivisa').reduce((a: number, s: any) => a + Number(s.importo), 0))

const pagatori = computed(() => {
  const colori = ['rgb(var(--io))', 'rgb(var(--partner))', 'rgb(var(--cat3))', 'rgb(var(--cat4))']
  const ordinati = [...members.value].sort((a: any, b: any) =>
    (a.user_id === mioId.value ? 0 : 1) - (b.user_id === mioId.value ? 0 : 1))
  return ordinati.map((m: any, i: number) => ({
    id: m.user_id as string,
    nome: m.user_id === mioId.value ? 'Io' : (m.display_name || '—'),
    colore: colori[i] ?? colori[0],
    importo: speseMese.value
      .filter((s: any) => s.ambito === 'condivisa' && s.pagatore_tipo === 'membro' && s.chi_paga === m.user_id)
      .reduce((a: number, s: any) => a + Number(s.importo), 0)
  })).filter(p => p.importo > 0)
})

// ---------- nuvola ----------
const LARGH = 340
interface Cerchio { x: number; y: number; r: number }

function impacchetta(valori: number[]): { cerchi: Cerchio[]; altezza: number } {
  const vmax = Math.max(...valori, 1)
  const gap = 5
  let rmax = LARGH * 0.3
  for (let t = 0; t < 20; t++) {
    const piazzati: Cerchio[] = []
    let ok = true
    for (const v of valori) {
      const r = Math.max(20, rmax * Math.sqrt(v / vmax))
      if (piazzati.length === 0) { piazzati.push({ x: LARGH / 2, y: r, r }); continue }
      const cy = piazzati.reduce((a, c) => a + c.y, 0) / piazzati.length
      let best: Cerchio | null = null
      let bestScore = Infinity
      for (const c of piazzati) {
        for (let a = 0; a < 360; a += 10) {
          const rad = (a * Math.PI) / 180
          const x = c.x + Math.cos(rad) * (c.r + r + gap)
          const y = c.y + Math.sin(rad) * (c.r + r + gap)
          if (x - r < 0 || x + r > LARGH || y - r < 0) continue
          if (piazzati.some(p => Math.hypot(p.x - x, p.y - y) < p.r + r + gap - 0.5)) continue
          const score = (x - LARGH / 2) ** 2 + (y - cy) ** 2
          if (score < bestScore) { bestScore = score; best = { x, y, r } }
        }
      }
      if (!best) { ok = false; break }
      piazzati.push(best)
    }
    const altezza = ok ? Math.max(...piazzati.map(c => c.y + c.r)) : Infinity
    if (ok && altezza <= 300) return { cerchi: piazzati, altezza: Math.ceil(altezza) }
    rmax *= 0.9
  }
  return { cerchi: [], altezza: 0 }
}

const COLORI_BOLLE = ['rgb(var(--cat1))', 'rgb(var(--cat2))', 'rgb(var(--cat3))', 'rgb(var(--cat4))', 'rgb(var(--cat5))']

const layout = computed(() => {
  const uid = modo.value === 'io' ? mioId.value : null
  const righe = [...spesoPerCategoria.value.entries()]
    .filter(([, v]) => v > 0)
    .map(([id, valore]) => {
      const cat = categorie.value.find((c: any) => c.id === id)
      const budget = id === 'none' ? null : budgetDi(id, uid)
      return { id, nome: cat?.name || 'Senza categoria', valore, over: budget !== null && valore > budget }
    })
    .sort((a, b) => b.valore - a.valore)

  // massimo 8 bolle: il resto confluisce in "Altro"
  let voci = righe
  if (righe.length > 8) {
    const resto = righe.slice(7).reduce((a, r) => a + r.valore, 0)
    voci = [...righe.slice(0, 7), { id: 'altro', nome: 'Altro', valore: resto, over: false }]
  }
  const { cerchi, altezza } = impacchetta(voci.map(v => v.valore))
  const bolle = voci.map((v, i) => {
    const c: Cerchio = cerchi[i] ?? { x: 0, y: 0, r: 0 }
    const maxCar = Math.max(3, Math.floor((2 * c.r - 14) / 7))
    return {
      ...v,
      x: c.x, y: c.y, r: c.r,
      colore: v.over ? 'rgb(var(--over))' : (COLORI_BOLLE[i % COLORI_BOLLE.length] ?? COLORI_BOLLE[0]),
      etichetta: v.nome.length > maxCar ? v.nome.slice(0, maxCar - 1) + '…' : v.nome,
      corpo: Math.max(11, Math.min(26, Math.round(c.r * 0.34)))
    }
  })
  return { bolle, altezza }
})
const bolle = computed(() => layout.value.bolle)
const altezza = computed(() => layout.value.altezza)
const haOver = computed(() => bolle.value.some(b => b.over))

function apriCategoria(id: string) {
  const mese = `${viewYear.value}-${pad(viewMonth.value + 1)}`
  const base: Record<string, string> = id === 'none' || id === 'altro' ? { mese } : { categoria: id, mese }
  if (modo.value === 'noi') base.ambito = 'condivisa'
  router.push({ path: '/transazioni', query: base })
}

// ---------- ultime spese ----------
function etichettaData(d: string): string {
  const data = new Date(`${d}T12:00:00`)
  const oggi = new Date(); oggi.setHours(12, 0, 0, 0)
  const giorni = Math.round((oggi.getTime() - data.getTime()) / 86400000)
  if (giorni === 0) return 'oggi'
  if (giorni === 1) return 'ieri'
  return data.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
}

const ultime = computed(() =>
  recenti.value
    .filter((s: any) => modo.value === 'noi'
      ? s.ambito === 'condivisa'
      : (s.ambito === 'condivisa' || s.chi_paga === mioId.value))
    .slice(0, 3)
    .map((s: any) => {
      const cat = categorie.value.find((c: any) => c.id === s.categoria_id)
      const imp = Number(s.importo)
      return {
        id: s.id as string,
        icona: cat?.icon || '📦',
        titolo: s.descrizione || cat?.name || 'Spesa',
        sotto: `${cat?.name || 'Senza categoria'} · ${etichettaData(s.data)}`,
        importo: imp < 0 ? `+${eur2(Math.abs(imp))}` : `−${eur2(imp)}`
      }
    })
)

// ---------- caricamento ----------
async function caricaFissi() {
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
  const { data: b } = await supabase.from('budget').select('*').eq('household_id', hid)
  budgetRows.value = b || []
  const { data: p } = await supabase.from('divisione_percentuali')
    .select('user_id, categoria_id, percentuale, decorrenza').eq('household_id', hid)
  percentuali.value = p || []
}

async function caricaSpese() {
  if (!household.value) return
  const hid = household.value.id
  const da = `${viewYear.value}-${pad(viewMonth.value + 1)}-01`
  const a = viewMonth.value === 11
    ? `${viewYear.value + 1}-01-01`
    : `${viewYear.value}-${pad(viewMonth.value + 2)}-01`
  const { data: s, error } = await supabase.from('spese')
    .select('id, data, importo, categoria_id, ambito, pagatore_tipo, chi_paga, descrizione')
    .eq('household_id', hid).gte('data', da).lt('data', a)
  if (error) { errore.value = error.message; return }
  errore.value = ''
  speseMese.value = s || []
}

async function caricaRecenti() {
  if (!household.value) return
  const { data: r } = await supabase.from('spese')
    .select('id, data, importo, categoria_id, ambito, pagatore_tipo, chi_paga, descrizione')
    .eq('household_id', household.value.id)
    .order('data', { ascending: false }).order('created_at', { ascending: false }).limit(15)
  recenti.value = r || []
}

onMounted(async () => {
  await loadHousehold()
  const { data: { session } } = await supabase.auth.getSession()
  mioId.value = session?.user?.id || ''

  let salvato: string | null = null
  try { salvato = localStorage.getItem('homeModo') } catch { /* ignora */ }
  modo.value = members.value.length < 2 ? 'io' : (salvato === 'io' ? 'io' : 'noi')

  await Promise.all([caricaFissi(), caricaSpese(), caricaRecenti()])
  pronto.value = true
})

watch([viewMonth, viewYear], () => { if (pronto.value) caricaSpese() })
</script>
