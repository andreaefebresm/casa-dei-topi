<template>
  <div class="min-h-screen bg-zinc-950 text-white pb-24">

    <div v-if="loading" class="flex items-center justify-center p-12">
      <div class="text-zinc-500">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-6 py-6">

      <!-- Switcher Io / Noi -->
      <div v-if="hasPartner" class="px-4">
        <div class="grid grid-cols-2 gap-2 bg-zinc-900 rounded-2xl p-1">
          <button :class="vista === 'io' ? 'bg-white text-zinc-950' : 'text-zinc-400'"
            class="rounded-xl py-2 font-semibold" @click="vista = 'io'">Io</button>
          <button :class="vista === 'noi' ? 'bg-white text-zinc-950' : 'text-zinc-400'"
            class="rounded-xl py-2 font-semibold" @click="vista = 'noi'">Noi</button>
        </div>
      </div>

      <!-- Mese nav -->
      <div class="flex items-center justify-between px-4">
        <button class="text-zinc-500 text-xl" @click="prevMese">←</button>
        <span class="font-semibold">{{ meseLabel }}</span>
        <button class="text-zinc-500 text-xl" @click="nextMese">→</button>
      </div>

      <!-- ===================== VISTA IO ===================== -->
      <template v-if="vista === 'io'">

        <!-- Residuo del mese -->
        <div class="px-4">
          <div class="bg-zinc-900 rounded-2xl px-4 py-5 flex flex-col gap-3">
            <div class="text-zinc-500 text-xs font-bold uppercase tracking-widest">Residuo del mese</div>
            <template v-if="io.budgetTotale > 0">
              <div class="text-4xl font-black" :class="io.residuo < 0 ? 'text-red-400' : ''">
                {{ io.residuo < 0 ? '−' : '' }}€{{ Math.abs(io.residuo).toFixed(2) }}
              </div>
              <div class="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div class="h-full rounded-full" :class="io.spesoInBudget > io.budgetTotale ? 'bg-red-400' : 'bg-white'"
                  :style="{ width: Math.min(100, (io.spesoInBudget / io.budgetTotale) * 100) + '%' }" />
              </div>
              <div class="flex justify-between text-sm text-zinc-500">
                <span>Speso €{{ io.spesoInBudget.toFixed(2) }}</span>
                <span>Budget €{{ io.budgetTotale.toFixed(2) }}</span>
              </div>
              <div v-if="io.ritmo !== null" class="text-sm"
                :class="io.ritmo > 0.5 ? 'text-red-400' : 'text-zinc-300'">
                {{ io.ritmo > 0.5 ? 'Sopra il ritmo di €' + io.ritmo.toFixed(2)
                  : io.ritmo < -0.5 ? 'Sotto il ritmo di €' + Math.abs(io.ritmo).toFixed(2)
                  : 'In linea con il ritmo' }}
              </div>
              <div v-if="io.fuoriBudget > 0.005" class="text-sm text-zinc-500">
                Fuori budget: €{{ io.fuoriBudget.toFixed(2) }}
              </div>
            </template>
            <template v-else>
              <div class="text-4xl font-black">€{{ io.totale.toFixed(2) }}</div>
              <div class="text-sm text-zinc-500">
                Speso questo mese.
                <NuxtLink to="/budget" class="text-white underline">Imposta un budget</NuxtLink>
                per vedere il residuo.
              </div>
            </template>
          </div>
        </div>

        <!-- Aggiunta rapida -->
        <div class="px-4">
          <NuxtLink to="/aggiungi"
            class="block bg-white text-zinc-950 font-bold py-4 rounded-2xl text-center">
            + Aggiungi spesa
          </NuxtLink>
        </div>

        <!-- Ultime 5 spese pagate da me -->
        <div class="px-4 flex flex-col gap-2">
          <h2 class="text-zinc-500 text-xs font-bold uppercase tracking-widest">Ultime spese</h2>
          <div v-if="ultimeMie.length === 0" class="text-zinc-600 text-center py-4 text-sm">Nessuna spesa</div>
          <div v-for="s in ultimeMie" :key="s.id" class="bg-zinc-900 rounded-2xl px-4 py-3 flex items-center gap-3">
            <div class="text-2xl">{{ s.categories?.icon || '📦' }}</div>
            <div class="flex-1 min-w-0">
              <div class="font-medium truncate">{{ s.descrizione || s.categories?.name }}</div>
              <div class="text-zinc-500 text-sm">
                {{ formatData(s.data) }}
                <span v-if="hasPartner"> · {{ s.ambito === 'privata' ? 'privata' : 'condivisa' }}</span>
              </div>
            </div>
            <div class="font-bold text-lg shrink-0">€{{ Number(s.importo).toFixed(2) }}</div>
          </div>
          <NuxtLink to="/transazioni" class="text-zinc-500 text-sm text-center pt-1">Tutte le transazioni →</NuxtLink>
        </div>
      </template>

      <!-- ===================== VISTA NOI ===================== -->
      <template v-else>

        <!-- Spesa condivisa vs budget comune -->
        <div class="px-4">
          <div class="bg-zinc-900 rounded-2xl px-4 py-5 flex flex-col gap-3">
            <div class="text-zinc-500 text-xs font-bold uppercase tracking-widest">Spesa condivisa</div>
            <div class="text-4xl font-black">€{{ noi.totale.toFixed(2) }}</div>
            <template v-if="noi.budgetTotale > 0">
              <div class="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div class="h-full rounded-full" :class="noi.spesoInBudget > noi.budgetTotale ? 'bg-red-400' : 'bg-white'"
                  :style="{ width: Math.min(100, (noi.spesoInBudget / noi.budgetTotale) * 100) + '%' }" />
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-zinc-500">Budget comune €{{ noi.budgetTotale.toFixed(2) }}</span>
                <span :class="noi.residuo < 0 ? 'text-red-400' : 'text-zinc-300'">
                  {{ noi.residuo < 0 ? 'Oltre di' : 'Resta' }} €{{ Math.abs(noi.residuo).toFixed(2) }}
                </span>
              </div>
            </template>
            <div v-else class="text-sm text-zinc-500">
              <NuxtLink to="/budget" class="text-white underline">Imposta un budget comune</NuxtLink>
              per confrontarlo con la spesa.
            </div>
          </div>
        </div>

        <!-- Saldo reciproco -->
        <div class="px-4">
          <NuxtLink v-for="s in saldoDescrizione" :key="s.da" to="/saldo"
            class="bg-zinc-900 rounded-2xl px-4 py-4 flex justify-between items-center">
            <div class="text-zinc-400 text-sm">
              <span class="text-white font-semibold">{{ s.da }}</span>
              deve a
              <span class="text-white font-semibold">{{ s.a }}</span>
            </div>
            <div class="text-2xl font-black">€{{ s.importo.toFixed(2) }}</div>
          </NuxtLink>
          <NuxtLink v-if="saldoDescrizione.length === 0" to="/saldo"
            class="block bg-zinc-900 rounded-2xl px-4 py-4 text-center text-zinc-500">
            Siete pari 🎉
          </NuxtLink>
        </div>

        <!-- Ultime spese condivise -->
        <div class="px-4 flex flex-col gap-2">
          <h2 class="text-zinc-500 text-xs font-bold uppercase tracking-widest">Ultime spese condivise</h2>
          <div v-if="ultimeCondivise.length === 0" class="text-zinc-600 text-center py-4 text-sm">Nessuna spesa</div>
          <div v-for="s in ultimeCondivise" :key="s.id" class="bg-zinc-900 rounded-2xl px-4 py-3 flex items-center gap-3">
            <div class="text-2xl">{{ s.categories?.icon || '📦' }}</div>
            <div class="flex-1 min-w-0">
              <div class="font-medium truncate">{{ s.descrizione || s.categories?.name }}</div>
              <div class="text-zinc-500 text-sm">{{ formatData(s.data) }} · {{ pagatore(s) }}</div>
            </div>
            <div class="font-bold text-lg shrink-0">€{{ Number(s.importo).toFixed(2) }}</div>
          </div>
          <NuxtLink to="/transazioni" class="text-zinc-500 text-sm text-center pt-1">Tutte le transazioni →</NuxtLink>
        </div>
      </template>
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
const meseLabel = computed(() => `${MESI[viewMonth.value]} ${viewYear.value}`)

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

const formatData = (d: string) => new Date(d).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
const pagatore = (s: any) =>
  s.pagatore_tipo === 'comune' ? 'Comune' : (members.value.find(m => m.user_id === s.chi_paga)?.display_name || '—')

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
  let totale = 0
  for (const s of speseDelMese.value) {
    let v = 0
    if (s.ambito === 'privata') {
      if (s.chi_paga === miaId.value) v = Number(s.importo)
    } else if (s.ambito === 'condivisa') {
      const perc = members.value.length === 1
        ? 100
        : percentualeAllaData(percentuali.value, miaId.value, s.categoria_id, s.data)
      v = Number(s.importo) * (perc / 100)
    }
    if (v) { totale += v; perCat[s.categoria_id] = (perCat[s.categoria_id] ?? 0) + v }
  }

  const budget = budgetMap(miaId.value)
  const budgetTotale = Object.values(budget).reduce((a, b) => a + b, 0)
  const spesoInBudget = Object.keys(budget).reduce((a, cat) => a + (perCat[cat] ?? 0), 0)

  // ritmo: solo per il mese in corso
  let ritmo: number | null = null
  const inCorso = viewMonth.value === now.getMonth() && viewYear.value === now.getFullYear()
  if (inCorso && budgetTotale > 0) {
    const giorniMese = new Date(viewYear.value, viewMonth.value + 1, 0).getDate()
    ritmo = spesoInBudget - budgetTotale * (now.getDate() / giorniMese)
  }

  return {
    totale, budgetTotale, spesoInBudget, ritmo,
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
  return { totale, budgetTotale, spesoInBudget, residuo: budgetTotale - spesoInBudget }
})

const ultimeMie = computed(() => spese.value.filter(s => s.chi_paga === miaId.value).slice(0, 5))
const ultimeCondivise = computed(() => spese.value.filter(s => s.ambito === 'condivisa').slice(0, 5))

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
