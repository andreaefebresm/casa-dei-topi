<template>
  <div class="min-h-screen bg-zinc-950 text-white pb-24">

    <div v-if="loading" class="flex items-center justify-center p-12">
      <div class="text-zinc-500">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-6 py-6">

      <!-- Mese nav -->
      <div class="flex items-center justify-between px-4">
        <button class="text-zinc-500 text-xl" @click="prevMese">←</button>
        <span class="font-semibold">{{ meseLable }}</span>
        <button class="text-zinc-500 text-xl" @click="nextMese">→</button>
      </div>

      <!-- Saldo -->
      <div v-if="!loading" class="px-4">
        <template v-if="members.length > 1">
          <div
            v-for="s in saldoDescrizione"
            :key="s.da"
            class="bg-zinc-900 rounded-2xl px-4 py-4 flex justify-between items-center"
          >
            <div class="text-zinc-400 text-sm">
              <span class="text-white font-semibold">{{ s.da }}</span>
              deve a
              <span class="text-white font-semibold">{{ s.a }}</span>
            </div>
            <div class="text-2xl font-black">€{{ s.importo.toFixed(2) }}</div>
          </div>
          <div v-if="saldoDescrizione.length === 0" class="bg-zinc-900 rounded-2xl px-4 py-4 text-center text-zinc-500">
            Siete pari 🎉
          </div>
        </template>
      </div>

      <!-- Spese del mese -->
      <div class="px-4 flex flex-col gap-2">
        <div v-if="speseDelMese.length === 0" class="text-zinc-600 text-center py-8">
          Nessuna voce per questo mese
        </div>
        <div
          v-for="s in speseDelMese"
          :key="s.id"
          class="bg-zinc-900 rounded-2xl px-4 py-3 flex items-center gap-3"
        >
          <div class="text-2xl">{{ s.categories?.icon || '📦' }}</div>
          <div class="flex-1 min-w-0">
            <div class="font-medium truncate">{{ s.descrizione || s.categories?.name }}</div>
            <div class="text-zinc-500 text-sm">
              {{ formatData(s.data) }} · {{ memberName(s.chi_paga) }}
              <span v-if="s.ambito === 'condivisa'"> · comune</span>
              <span v-else-if="s.ambito === 'privata'"> · privata</span>
            </div>
          </div>
          <div class="font-bold text-lg shrink-0">€{{ s.importo.toFixed(2) }}</div>
          <button class="text-zinc-600 text-sm ml-1" @click="eliminaSpesa(s.id)">✕</button>
        </div>
      </div>

      <!-- Guadagni del mese -->
      <div class="px-4 flex flex-col gap-2">
        <h2 class="text-zinc-500 text-xs font-bold uppercase tracking-widest">Entrate</h2>
        <div v-if="guadagniDelMese.length === 0" class="text-zinc-600 text-center py-4 text-sm">
          Nessuna entrata
        </div>
        <div
          v-for="g in guadagniDelMese"
          :key="g.id"
          class="bg-zinc-900 rounded-2xl px-4 py-3 flex items-center gap-3"
        >
          <div class="text-2xl">{{ g.categories?.icon || '💰' }}</div>
          <div class="flex-1 min-w-0">
            <div class="font-medium truncate">{{ g.descrizione || g.categories?.name }}</div>
            <div class="text-zinc-500 text-sm">{{ formatData(g.data) }} · {{ memberName(g.chi_guadagna) }}</div>
          </div>
          <div class="font-bold text-lg text-green-400 shrink-0">+€{{ g.importo.toFixed(2) }}</div>
          <button class="text-zinc-600 text-sm ml-1" @click="eliminaGuadagno(g.id)">✕</button>
        </div>
      </div>
    </div>

   
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const router = useRouter()
const { household, members, loading, loadHousehold } = useHousehold()

const now = new Date()
const viewMonth = ref(now.getMonth())
const viewYear = ref(now.getFullYear())

const spese = ref<any[]>([])
const guadagni = ref<any[]>([])

const MESI = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre']

const meseLable = computed(() => `${MESI[viewMonth.value]} ${viewYear.value}`)

const speseDelMese = computed(() =>
  spese.value.filter(s => {
    const d = new Date(s.data)
    return d.getMonth() === viewMonth.value && d.getFullYear() === viewYear.value
  })
)

const guadagniDelMese = computed(() =>
  guadagni.value.filter(g => {
    const d = new Date(g.data)
    return d.getMonth() === viewMonth.value && d.getFullYear() === viewYear.value
  })
)

const { calcola, descrizione } = useSaldo()

const saldoDescrizione = ref<any[]>([])

watch([spese, members], async () => {
  if (!household.value) return
  const totals = await calcola(spese.value, members.value, household.value.id)
  saldoDescrizione.value = descrizione(totals, members.value)
}, { deep: true })

function prevMese() {
  if (viewMonth.value === 0) { viewMonth.value = 11; viewYear.value-- }
  else viewMonth.value--
}

function nextMese() {
  if (viewMonth.value === 11) { viewMonth.value = 0; viewYear.value++ }
  else viewMonth.value++
}

function memberName(userId: string) {
  return members.value.find(m => m.user_id === userId)?.display_name || userId
}

function formatData(d: string) {
  return new Date(d).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
}

async function loadDati() {
  if (!household.value) return
  const { data: s } = await supabase
    .from('spese')
    .select('*, categories(name, icon)')
    .eq('household_id', household.value.id)
    .eq('arch', false)
    .order('data', { ascending: false }) as any
  spese.value = s || []

  const { data: g } = await supabase
    .from('guadagni')
    .select('*, categories(name, icon)')
    .eq('household_id', household.value.id)
    .eq('arch', false)
    .order('data', { ascending: false }) as any
  guadagni.value = g || []
}

async function eliminaSpesa(id: string) {
  const { error } = await supabase.from('spese').delete().eq('id', id) as any
  if (!error) spese.value = spese.value.filter(s => s.id !== id)
}

async function eliminaGuadagno(id: string) {
  const { error } = await supabase.from('guadagni').delete().eq('id', id) as any
  if (!error) guadagni.value = guadagni.value.filter(g => g.id !== id)
}

onMounted(async () => {
  await loadHousehold()
  await loadDati()
})

async function logout() {
  await supabase.auth.signOut()
  router.push('/login')
}
</script>