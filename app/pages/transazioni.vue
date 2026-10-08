<template>
  <div class="min-h-screen bg-zinc-950 text-white pb-24">

    <div v-if="loading" class="flex items-center justify-center p-12">
      <div class="text-zinc-500">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-4 py-6">

      <!-- Mese nav -->
      <div class="flex items-center justify-between px-4">
        <button class="text-zinc-500 text-xl" @click="prevMese">←</button>
        <span class="font-semibold">{{ cercaTesto.trim() ? 'Tutto lo storico' : meseLabel }}</span>
        <button class="text-zinc-500 text-xl" @click="nextMese">→</button>
      </div>

      <!-- Ricerca + filtri -->
      <div class="px-4 flex flex-col gap-2">
        <input v-model="cercaTesto" type="text" placeholder="Cerca in tutto lo storico…"
          class="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-600 outline-none focus:border-white" />
        <button class="text-zinc-500 text-sm text-left" @click="filtriAperti = !filtriAperti">
          {{ filtriAperti ? '− Nascondi filtri' : '+ Filtri' }}{{ filtriAttivi ? ' (attivi)' : '' }}
        </button>
        <div v-if="filtriAperti" class="bg-zinc-900 rounded-2xl px-4 py-4 flex flex-col gap-3">
          <div class="flex flex-wrap gap-2">
            <button v-for="o in opzioniTipo" :key="o.v"
              :class="fTipo === o.v ? 'bg-white text-zinc-950' : 'bg-zinc-800 border border-zinc-700 text-zinc-400'"
              class="rounded-full px-3 py-1.5 text-sm" @click="fTipo = o.v">{{ o.l }}</button>
          </div>
          <div v-if="members.length > 1" class="flex flex-wrap gap-2">
            <button
              :class="fChi === '' ? 'bg-white text-zinc-950' : 'bg-zinc-800 border border-zinc-700 text-zinc-400'"
              class="rounded-full px-3 py-1.5 text-sm" @click="fChi = ''">Tutti</button>
            <button v-for="m in members" :key="m.user_id"
              :class="fChi === m.user_id ? 'bg-white text-zinc-950' : 'bg-zinc-800 border border-zinc-700 text-zinc-400'"
              class="rounded-full px-3 py-1.5 text-sm" @click="fChi = m.user_id">{{ m.display_name }}</button>
          </div>
          <div v-if="members.length > 1" class="flex flex-wrap gap-2">
            <button v-for="o in opzioniAmbito" :key="o.v"
              :class="fAmbito === o.v ? 'bg-white text-zinc-950' : 'bg-zinc-800 border border-zinc-700 text-zinc-400'"
              class="rounded-full px-3 py-1.5 text-sm" @click="fAmbito = o.v">{{ o.l }}</button>
          </div>
          <select v-model="fCategoria"
            class="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none focus:border-white">
            <option value="">Tutte le categorie</option>
            <option v-for="c in categorie" :key="c.id" :value="c.id">{{ c.icon }} {{ c.name }}</option>
          </select>
          <button class="text-zinc-400 text-sm text-left" @click="resetFiltri">Azzera filtri</button>
        </div>
      </div>

      <!-- Totali -->
      <div class="px-4 grid grid-cols-2 gap-2">
        <div class="bg-zinc-900 rounded-2xl px-4 py-3">
          <div class="text-zinc-500 text-xs uppercase tracking-widest">Uscite</div>
          <div class="font-bold text-lg">€{{ totaleUscite.toFixed(2) }}</div>
        </div>
        <div class="bg-zinc-900 rounded-2xl px-4 py-3">
          <div class="text-zinc-500 text-xs uppercase tracking-widest">Entrate</div>
          <div class="font-bold text-lg text-green-400">€{{ totaleEntrate.toFixed(2) }}</div>
        </div>
      </div>

      <!-- Lista -->
      <div class="px-4 flex flex-col gap-2">
        <div v-if="vociFiltrate.length === 0" class="text-zinc-600 text-center py-8">Nessuna voce</div>
        <button v-for="v in vociFiltrate" :key="v.kind + v.id"
          class="bg-zinc-900 rounded-2xl px-4 py-3 flex items-center gap-3 text-left w-full"
          @click="apriDettaglio(v)">
          <div class="text-2xl">{{ v.categories?.icon || (v.kind === 'spesa' ? '📦' : '💰') }}</div>
          <div class="flex-1 min-w-0">
            <div class="font-medium truncate">{{ v.descrizione || v.categories?.name }}</div>
            <div class="text-zinc-500 text-sm">
              {{ formatData(v.data) }} · {{ nomeChi(v) }}
              <span v-if="v.kind === 'spesa' && members.length > 1"> · {{ v.ambito === 'privata' ? 'privata' : 'condivisa' }}</span>
            </div>
          </div>
          <div class="font-bold text-lg shrink-0" :class="v.kind === 'guadagno' ? 'text-green-400' : ''">
            {{ v.kind === 'guadagno' ? '+' : '' }}€{{ v.importo.toFixed(2) }}
          </div>
        </button>
      </div>
    </div>

    <!-- Dettaglio / modifica -->
    <div v-if="sel" class="fixed inset-0 bg-black/60 z-50 flex items-end" @click.self="chiudi">
      <div class="bg-zinc-950 border-t border-zinc-800 rounded-t-3xl w-full max-h-[90vh] overflow-y-auto px-4 pt-5 pb-10 flex flex-col gap-5">
        <div class="flex justify-between items-center">
          <h2 class="text-lg font-bold">{{ sel.kind === 'spesa' ? 'Uscita' : 'Entrata' }}</h2>
          <button class="text-zinc-500" @click="chiudi">Chiudi</button>
        </div>

        <div class="bg-zinc-900 rounded-2xl px-4 py-3 flex items-center gap-2">
          <span class="text-zinc-500 text-2xl font-bold">€</span>
          <input v-model="edit.importo" type="text" inputmode="decimal"
            class="bg-transparent text-white text-4xl font-black w-full outline-none" />
        </div>

        <div v-if="members.length > 1">
          <label class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2 block">
            {{ sel.kind === 'guadagno' ? 'Chi ha guadagnato' : 'Chi ha pagato' }}
          </label>
          <div class="flex flex-wrap gap-2">
            <button v-for="m in members" :key="m.user_id"
              :class="edit.pagatoreTipo === 'membro' && edit.chi === m.user_id ? 'bg-white text-zinc-950' : 'bg-zinc-900 border border-zinc-700 text-zinc-400'"
              class="rounded-xl px-4 py-3 font-semibold" @click="edit.pagatoreTipo = 'membro'; edit.chi = m.user_id">{{ m.display_name }}</button>
            <button v-if="sel.kind === 'spesa' && household?.has_conto_comune && edit.ambito === 'condivisa'"
              :class="edit.pagatoreTipo === 'comune' ? 'bg-white text-zinc-950' : 'bg-zinc-900 border border-zinc-700 text-zinc-400'"
              class="rounded-xl px-4 py-3 font-semibold" @click="edit.pagatoreTipo = 'comune'; edit.chi = ''">Comune</button>
          </div>
        </div>

        <div v-if="sel.kind === 'spesa' && members.length > 1">
          <label class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2 block">Ambito</label>
          <div class="flex gap-2">
            <button :class="edit.ambito === 'condivisa' ? 'bg-white text-zinc-950' : 'bg-zinc-900 border border-zinc-700 text-zinc-400'"
              class="rounded-xl px-4 py-3 font-semibold flex-1" @click="edit.ambito = 'condivisa'">Condivisa</button>
            <button :class="edit.ambito === 'privata' ? 'bg-white text-zinc-950' : 'bg-zinc-900 border border-zinc-700 text-zinc-400'"
              class="rounded-xl px-4 py-3 font-semibold flex-1" @click="cambiaAPrivata">Privata</button>
          </div>
          <p v-if="sel.ambito === 'privata' && edit.ambito === 'condivisa'" class="text-zinc-500 text-xs mt-2">
            Resa condivisa: resta nel mese della sua data originale, cambia solo come conta nel saldo.
          </p>
        </div>

        <div v-if="sel.kind === 'spesa' && edit.ambito === 'privata' && members.length > 1">
          <label class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2 block">Per chi</label>
          <div class="flex flex-wrap gap-2">
            <button v-for="m in members" :key="m.user_id"
              :class="edit.perChi === m.user_id ? 'bg-white text-zinc-950' : 'bg-zinc-900 border border-zinc-700 text-zinc-400'"
              class="rounded-xl px-4 py-3 font-semibold text-sm" @click="edit.perChi = m.user_id">{{ m.display_name }}</button>
          </div>
        </div>

        <div>
          <label class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2 block">Categoria</label>
          <div class="flex flex-wrap gap-2">
            <button v-for="c in categorieEdit" :key="c.id"
              :class="edit.categoriaId === c.id ? 'bg-white text-zinc-950' : 'bg-zinc-900 border border-zinc-700 text-zinc-400'"
              class="rounded-full px-3 py-1.5 text-sm" @click="edit.categoriaId = c.id">{{ c.icon }} {{ c.name }}</button>
          </div>
        </div>

        <div>
          <label class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2 block">Descrizione</label>
          <input v-model="edit.descrizione" type="text"
            class="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none focus:border-white" />
        </div>

        <div>
          <label class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2 block">Data</label>
          <input v-model="edit.data" type="date"
            class="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none focus:border-white" />
        </div>

        <p v-if="editError" class="text-red-400 text-sm">{{ editError }}</p>

        <button :disabled="salvando" class="bg-white text-zinc-950 font-bold py-4 rounded-2xl disabled:opacity-40" @click="salva">
          {{ salvando ? 'Salvataggio…' : 'Salva modifiche' }}
        </button>

        <button v-if="puoRivelare" class="bg-zinc-900 border border-zinc-700 text-white font-semibold py-3 rounded-2xl" @click="rivela">
          Rivela al partner (irreversibile)
        </button>

        <button class="text-red-400 text-sm text-center" @click="elimina">Elimina</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const { household, members, loading, loadHousehold } = useHousehold()

const MESI = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre']
const now = new Date()
const viewMonth = ref(now.getMonth())
const viewYear = ref(now.getFullYear())
const meseLabel = computed(() => `${MESI[viewMonth.value]} ${viewYear.value}`)

const voci = ref<any[]>([])
const categorie = ref<any[]>([])
const miaId = ref('')

// filtri
const cercaTesto = ref('')
const filtriAperti = ref(false)
const fTipo = ref<'' | 'spesa' | 'guadagno'>('')
const fChi = ref('')
const fAmbito = ref<'' | 'condivisa' | 'privata'>('')
const fCategoria = ref('')
const opzioniTipo = [
  { v: '', l: 'Tutte' }, { v: 'spesa', l: 'Uscite' }, { v: 'guadagno', l: 'Entrate' }
] as const
const opzioniAmbito = [
  { v: '', l: 'Ogni ambito' }, { v: 'condivisa', l: 'Condivise' }, { v: 'privata', l: 'Private' }
] as const
const filtriAttivi = computed(() => !!(fTipo.value || fChi.value || fAmbito.value || fCategoria.value))
function resetFiltri() { fTipo.value = ''; fChi.value = ''; fAmbito.value = ''; fCategoria.value = '' }

function prevMese() {
  if (viewMonth.value === 0) { viewMonth.value = 11; viewYear.value-- } else viewMonth.value--
}
function nextMese() {
  if (viewMonth.value === 11) { viewMonth.value = 0; viewYear.value++ } else viewMonth.value++
}
function formatData(d: string) {
  return new Date(d).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
}

function nomeChi(v: any) {
  if (v.pagatore_tipo === 'comune') return 'Comune'
  return members.value.find(m => m.user_id === v.chi)?.display_name || '—'
}

// spese private di un altro membro, non rivelate, con visibilità "nascosta": non si mostrano
const vociVisibili = computed(() =>
  voci.value.filter(v => {
    if (v.kind !== 'spesa' || v.ambito !== 'privata') return true
    if (household.value?.visibilita_spese_private !== 'nascosta') return true
    return v.created_by === miaId.value || v.rivelata
  })
)

const vociFiltrate = computed(() => {
  const q = cercaTesto.value.trim().toLowerCase()
  return vociVisibili.value.filter(v => {
    if (q) {
      const testo = `${v.descrizione || ''} ${v.categories?.name || ''}`.toLowerCase()
      if (!testo.includes(q)) return false
    } else {
      const d = new Date(v.data)
      if (d.getMonth() !== viewMonth.value || d.getFullYear() !== viewYear.value) return false
    }
    if (fTipo.value && v.kind !== fTipo.value) return false
    if (fChi.value && v.chi !== fChi.value) return false
    if (fAmbito.value && !(v.kind === 'spesa' && v.ambito === fAmbito.value)) return false
    if (fCategoria.value && v.categoria_id !== fCategoria.value) return false
    return true
  })
})

const totaleUscite = computed(() => vociFiltrate.value.filter(v => v.kind === 'spesa').reduce((s, v) => s + v.importo, 0))
const totaleEntrate = computed(() => vociFiltrate.value.filter(v => v.kind === 'guadagno').reduce((s, v) => s + v.importo, 0))

async function loadDati() {
  if (!household.value) return
  const hid = household.value.id
  const { data: s } = await supabase.from('spese').select('*, categories(name, icon)')
    .eq('household_id', hid).eq('arch', false).order('data', { ascending: false }) as any
  const { data: g } = await supabase.from('guadagni').select('*, categories(name, icon)')
    .eq('household_id', hid).eq('arch', false).order('data', { ascending: false }) as any

  const spese = (s || []).map((x: any) => ({ ...x, kind: 'spesa', chi: x.chi_paga }))
  const guadagni = (g || []).map((x: any) => ({ ...x, kind: 'guadagno', chi: x.chi_guadagna, pagatore_tipo: 'membro' }))
  voci.value = [...spese, ...guadagni].sort((a, b) => b.data.localeCompare(a.data))
}

onMounted(async () => {
  await loadHousehold()
  const { data: { session } } = await supabase.auth.getSession()
  miaId.value = session?.user?.id || ''
  const { data: cats } = await supabase.from('categories').select('*')
    .eq('household_id', household.value?.id) as any
  categorie.value = (cats || []).filter((c: any) => !c.is_hidden)
  await loadDati()
})

// --- dettaglio / modifica ---
const sel = ref<any>(null)
const edit = reactive({
  importo: '', data: '', categoriaId: '', descrizione: '',
  pagatoreTipo: 'membro' as 'membro' | 'comune', chi: '',
  ambito: 'condivisa' as 'condivisa' | 'privata', perChi: ''
})
const editError = ref('')
const salvando = ref(false)

const categorieEdit = computed(() =>
  categorie.value.filter(c => c.type === (sel.value?.kind === 'guadagno' ? 'guadagno' : 'spesa'))
)

const puoRivelare = computed(() =>
  sel.value?.kind === 'spesa' && sel.value.ambito === 'privata' && !sel.value.rivelata &&
  sel.value.created_by === miaId.value && household.value?.visibilita_spese_private === 'nascosta'
)

function apriDettaglio(v: any) {
  sel.value = v
  edit.importo = String(v.importo).replace('.', ',')
  edit.data = v.data
  edit.categoriaId = v.categoria_id || ''
  edit.descrizione = v.descrizione || ''
  edit.pagatoreTipo = v.pagatore_tipo === 'comune' ? 'comune' : 'membro'
  edit.chi = v.chi || ''
  edit.ambito = v.ambito === 'privata' ? 'privata' : 'condivisa'
  edit.perChi = v.spesa_per && v.spesa_per !== 'comune' ? v.spesa_per : (v.chi || members.value[0]?.user_id || '')
  editError.value = ''
}
function chiudi() { sel.value = null }

// "Comune" come pagatore ha senso solo sulle condivise
function cambiaAPrivata() {
  edit.ambito = 'privata'
  if (edit.pagatoreTipo === 'comune') {
    edit.pagatoreTipo = 'membro'
    edit.chi = members.value[0]?.user_id || ''
  }
  if (!edit.perChi) edit.perChi = edit.chi
}

async function salva() {
  const amt = parseFloat(edit.importo.replace(',', '.').replace(/[^0-9.]/g, ''))
  if (!amt || amt <= 0) { editError.value = 'Importo non valido'; return }
  if (edit.pagatoreTipo === 'membro' && !edit.chi) { editError.value = 'Seleziona chi'; return }
  if (!edit.categoriaId) { editError.value = 'Seleziona una categoria'; return }
  salvando.value = true
  editError.value = ''

  let error: any
  if (sel.value.kind === 'spesa') {
    const spesaPer = members.value.length === 1
      ? members.value[0].user_id
      : edit.ambito === 'condivisa' ? 'comune' : edit.perChi
    ;({ error } = await (supabase as any).from('spese').update({
      importo: amt, data: edit.data, categoria_id: edit.categoriaId, descrizione: edit.descrizione,
      pagatore_tipo: edit.pagatoreTipo,
      chi_paga: edit.pagatoreTipo === 'membro' ? edit.chi : null,
      ambito: edit.ambito, spesa_per: spesaPer
    }).eq('id', sel.value.id))
  } else {
    ;({ error } = await (supabase as any).from('guadagni').update({
      importo: amt, data: edit.data, categoria_id: edit.categoriaId, descrizione: edit.descrizione,
      chi_guadagna: edit.chi
    }).eq('id', sel.value.id))
  }
  salvando.value = false
  if (error) { editError.value = error.message; return }
  chiudi()
  await loadDati()
}

async function rivela() {
  if (!confirm('Il partner vedrà questa spesa. Non si può annullare. Continuare?')) return
  const { error } = await (supabase as any).from('spese').update({ rivelata: true }).eq('id', sel.value.id)
  if (error) { editError.value = error.message; return }
  chiudi()
  await loadDati()
}

async function elimina() {
  if (!confirm('Eliminare questa voce?')) return
  const tabella = sel.value.kind === 'spesa' ? 'spese' : 'guadagni'
  const { error } = await (supabase as any).from(tabella).delete().eq('id', sel.value.id)
  if (error) { editError.value = error.message; return }
  chiudi()
  await loadDati()
}
</script>
