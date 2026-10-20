<template>
  <div class="min-h-screen app-bg text-ink font-sans pb-40">

    <div v-if="loading || !pronto" class="flex items-center justify-center p-12">
      <div class="font-label text-[11px] uppercase tracking-[0.18em] text-mute">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-8 py-6">

      <!-- Mese nav -->
      <div class="flex items-center justify-between px-4">
        <button class="h-11 w-11 rounded-full bg-card shadow-float flex items-center justify-center" aria-label="Mese precedente" @click="prevMese">←</button>
        <span class="font-display text-2xl">{{ meseLabel }}</span>
        <button class="h-11 w-11 rounded-full bg-card shadow-float flex items-center justify-center" aria-label="Mese successivo" @click="nextMese">→</button>
      </div>

      <!-- Budget personale -->
      <section class="px-4 flex flex-col gap-3">
        <div class="px-1">
          <h2 class="font-display text-2xl">Il mio budget</h2>
          <p class="text-mute text-sm mt-1">Spese private pagate da te + la tua quota delle condivise. Lo vedi solo tu.</p>
        </div>
        <div v-if="righeMie.length === 0" class="font-label text-[11px] uppercase tracking-[0.18em] text-mute text-center py-6">Nessuna categoria</div>
        <div v-for="r in righeMie" :key="r.id" class="bg-card rounded-[24px] shadow-float px-4 py-3.5 flex flex-col gap-3">
          <div class="flex items-center gap-3">
            <div class="h-10 w-10 rounded-full bg-paper flex items-center justify-center text-lg shrink-0">{{ r.icon || '📦' }}</div>
            <div class="flex-1 min-w-0 font-medium truncate">{{ r.name }}</div>
            <input :value="bozzaMio[r.id] ?? ''" type="text" inputmode="decimal" placeholder="budget"
              class="w-24 bg-paper border border-line rounded-full px-3 py-1.5 text-right text-sm text-ink placeholder:text-mute/60 outline-none focus:border-ink"
              @input="bozzaMio[r.id] = ($event.target as HTMLInputElement).value"
              @change="salvaBudget(r.id, mioId, bozzaMio[r.id])" />
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-mute">Speso €{{ f2(r.speso) }}</span>
            <span v-if="r.budget !== null" class="flex items-center gap-1.5">
              <span v-if="r.budget - r.speso < 0" class="h-2 w-2 rounded-full bg-over" />
              {{ r.budget - r.speso < 0 ? 'Oltre di' : 'Resta' }} €{{ f2(Math.abs(r.budget - r.speso)) }}
            </span>
          </div>
          <div v-if="r.budget !== null && r.budget > 0" class="h-2 bg-sand/60 rounded-full overflow-hidden">
            <div class="h-full rounded-full" :class="r.speso > r.budget ? 'bg-over' : 'bg-ink'"
              :style="{ width: Math.min(100, (r.speso / r.budget) * 100) + '%' }" />
          </div>
        </div>
      </section>

      <!-- Budget comune -->
      <section v-if="members.length > 1" class="px-4 flex flex-col gap-3">
        <div class="px-1">
          <h2 class="font-display text-2xl">Budget comune</h2>
          <p class="text-mute text-sm mt-1">Tutte le spese condivise del mese. Lo vedete entrambi.</p>
        </div>
        <div v-for="r in righeComune" :key="r.id" class="bg-card rounded-[24px] shadow-float px-4 py-3.5 flex flex-col gap-3">
          <div class="flex items-center gap-3">
            <div class="h-10 w-10 rounded-full bg-paper flex items-center justify-center text-lg shrink-0">{{ r.icon || '📦' }}</div>
            <div class="flex-1 min-w-0 font-medium truncate">{{ r.name }}</div>
            <input :value="bozzaComune[r.id] ?? ''" type="text" inputmode="decimal" placeholder="budget"
              class="w-24 bg-paper border border-line rounded-full px-3 py-1.5 text-right text-sm text-ink placeholder:text-mute/60 outline-none focus:border-ink"
              @input="bozzaComune[r.id] = ($event.target as HTMLInputElement).value"
              @change="salvaBudget(r.id, null, bozzaComune[r.id])" />
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-mute">Speso €{{ f2(r.speso) }}</span>
            <span v-if="r.budget !== null" class="flex items-center gap-1.5">
              <span v-if="r.budget - r.speso < 0" class="h-2 w-2 rounded-full bg-over" />
              {{ r.budget - r.speso < 0 ? 'Oltre di' : 'Resta' }} €{{ f2(Math.abs(r.budget - r.speso)) }}
            </span>
          </div>
          <div v-if="r.budget !== null && r.budget > 0" class="h-2 bg-sand/60 rounded-full overflow-hidden">
            <div class="h-full rounded-full" :class="r.speso > r.budget ? 'bg-over' : 'bg-ink'"
              :style="{ width: Math.min(100, (r.speso / r.budget) * 100) + '%' }" />
          </div>
        </div>
      </section>

      <p v-if="errore" class="px-5 text-ink text-sm flex items-center gap-2">
        <span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ errore }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const { household, members, loading, loadHousehold } = useHousehold()
const { percentualeAllaData } = useSaldo()

const f2 = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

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

const pronto = ref(false)
const errore = ref('')
const mioId = ref('')
const categorie = ref<any[]>([])
const spese = ref<any[]>([])
const percentuali = ref<any[]>([])
const budgetRows = ref<any[]>([])
const bozzaMio = reactive<Record<string, string>>({})
const bozzaComune = reactive<Record<string, string>>({})

const speseDelMese = computed(() =>
  spese.value.filter(s => {
    const d = new Date(s.data)
    return d.getMonth() === viewMonth.value && d.getFullYear() === viewYear.value
  })
)

const budgetDi = (catId: string, userId: string | null) => {
  const r = budgetRows.value.find(b => b.categoria_id === catId && (userId ? b.user_id === userId : b.user_id === null))
  return r ? Number(r.importo) : null
}

function costruisciRighe(modo: 'mio' | 'comune') {
  const righe = categorie.value.map(c => {
    let speso = 0
    for (const s of speseDelMese.value) {
      if (s.categoria_id !== c.id) continue
      if (modo === 'comune') {
        if (s.ambito === 'condivisa') speso += Number(s.importo)
      } else if (s.ambito === 'privata') {
        if (s.chi_paga === mioId.value) speso += Number(s.importo)
      } else if (s.ambito === 'condivisa') {
        const perc = members.value.length === 1
          ? 100
          : percentualeAllaData(percentuali.value, mioId.value, c.id, s.data)
        speso += Number(s.importo) * (perc / 100)
      }
    }
    const budget = budgetDi(c.id, modo === 'mio' ? mioId.value : null)
    return { id: c.id, name: c.name, icon: c.icon, speso, budget }
  })
  // prima le categorie con budget o spesa, poi le altre
  return righe.sort((a, b) => {
    const pa = (a.budget !== null || a.speso > 0) ? 0 : 1
    const pb = (b.budget !== null || b.speso > 0) ? 0 : 1
    return pa - pb || a.name.localeCompare(b.name)
  })
}

const righeMie = computed(() => costruisciRighe('mio'))
const righeComune = computed(() => costruisciRighe('comune'))

async function carica() {
  if (!household.value) return
  const hid = household.value.id

  const { data: cats } = await supabase.from('categories').select('id, name, icon, type, is_hidden')
    .eq('household_id', hid) as any
  categorie.value = (cats || []).filter((c: any) => c.type === 'spesa' && !c.is_hidden)

  const { data: s } = await supabase.from('spese')
    .select('id, data, importo, categoria_id, ambito, pagatore_tipo, chi_paga')
    .eq('household_id', hid) as any
  spese.value = s || []

  const { data: p } = await (supabase as any).from('divisione_percentuali')
    .select('user_id, categoria_id, percentuale, decorrenza').eq('household_id', hid)
  percentuali.value = p || []

  const { data: b } = await (supabase as any).from('budget').select('*').eq('household_id', hid)
  budgetRows.value = b || []

  for (const c of categorie.value) {
    const mio = budgetDi(c.id, mioId.value)
    const com = budgetDi(c.id, null)
    bozzaMio[c.id] = mio !== null ? String(mio).replace('.', ',') : ''
    bozzaComune[c.id] = com !== null ? String(com).replace('.', ',') : ''
  }
}

onMounted(async () => {
  await loadHousehold()
  const { data: { session } } = await supabase.auth.getSession()
  mioId.value = session?.user?.id || ''
  await carica()
  pronto.value = true
})

// userId null = budget comune. Valore vuoto = rimuove il budget.
async function salvaBudget(categoriaId: string, userId: string | null, valore: string | undefined) {
  errore.value = ''
  const testo = (valore ?? '').trim()
  const esistente = budgetRows.value.find(b =>
    b.categoria_id === categoriaId && (userId ? b.user_id === userId : b.user_id === null))

  if (testo === '') {
    if (esistente) {
      const { error } = await (supabase as any).from('budget').delete().eq('id', esistente.id)
      if (error) { errore.value = error.message; return }
    }
  } else {
    const importo = parseFloat(testo.replace(',', '.').replace(/[^0-9.]/g, ''))
    if (isNaN(importo) || importo < 0) { errore.value = 'Importo non valido'; return }
    if (esistente) {
      const { error } = await (supabase as any).from('budget').update({ importo }).eq('id', esistente.id)
      if (error) { errore.value = error.message; return }
    } else {
      const { error } = await (supabase as any).from('budget').insert({
        household_id: household.value.id, user_id: userId, categoria_id: categoriaId, importo
      })
      if (error) { errore.value = error.message; return }
    }
  }
  await carica()
}
</script>
