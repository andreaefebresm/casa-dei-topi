<template>
  <div class="min-h-screen app-bg text-ink font-sans pb-40">

    <div v-if="loading" class="flex items-center justify-center p-12">
      <div class="font-label text-[11px] uppercase tracking-[0.18em] text-mute">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-4 py-6">

      <!-- Mese nav -->
      <div class="flex items-center justify-between px-4">
        <button class="h-11 w-11 rounded-full bg-card shadow-float flex items-center justify-center" aria-label="Mese precedente" @click="prevMese">←</button>
        <span class="font-display text-2xl">{{ cercaTesto.trim() ? 'Tutto lo storico' : meseLabel }}</span>
        <button class="h-11 w-11 rounded-full bg-card shadow-float flex items-center justify-center" aria-label="Mese successivo" @click="nextMese">→</button>
      </div>

      <!-- Ricerca + filtri -->
      <div class="px-4 flex flex-col gap-3">
        <input v-model="cercaTesto" type="text" placeholder="Cerca in tutto lo storico…"
          class="w-full bg-card border border-line rounded-full px-5 py-3.5 text-ink placeholder:text-mute/60 outline-none focus:border-ink" />
        <button class="font-label text-[11px] uppercase tracking-[0.18em] text-mute text-left px-2" @click="filtriAperti = !filtriAperti">
          {{ filtriAperti ? '− Nascondi filtri' : '+ Filtri' }}{{ filtriAttivi ? ' (attivi)' : '' }}
        </button>
        <div v-if="filtriAperti" class="bg-card rounded-[28px] shadow-float px-4 py-4 flex flex-col gap-3">
          <div class="flex flex-wrap gap-2">
            <button v-for="o in opzioniTipo" :key="o.v"
              :class="fTipo === o.v ? 'bg-nav text-navfg' : 'bg-paper border border-line text-mute'"
              class="rounded-full px-3.5 py-1.5 text-sm" @click="fTipo = o.v">{{ o.l }}</button>
          </div>
          <div v-if="members.length > 1" class="flex flex-wrap gap-2">
            <button
              :class="fChi === '' ? 'bg-nav text-navfg' : 'bg-paper border border-line text-mute'"
              class="rounded-full px-3.5 py-1.5 text-sm" @click="fChi = ''">Tutti</button>
            <button v-for="m in members" :key="m.user_id"
              :class="fChi === m.user_id ? 'bg-nav text-navfg' : 'bg-paper border border-line text-mute'"
              class="rounded-full px-3.5 py-1.5 text-sm" @click="fChi = m.user_id">{{ m.display_name }}</button>
          </div>
          <div v-if="members.length > 1" class="flex flex-wrap gap-2">
            <button v-for="o in opzioniAmbito" :key="o.v"
              :class="fAmbito === o.v ? 'bg-nav text-navfg' : 'bg-paper border border-line text-mute'"
              class="rounded-full px-3.5 py-1.5 text-sm" @click="fAmbito = o.v">{{ o.l }}</button>
          </div>
          <select v-model="fCategoria"
            class="bg-paper border border-line rounded-2xl px-4 py-3 text-ink outline-none focus:border-ink">
            <option value="">Tutte le categorie</option>
            <option v-for="c in categorie" :key="c.id" :value="c.id">{{ c.icon }} {{ c.name }}</option>
          </select>
          <button class="font-label text-[11px] uppercase tracking-[0.18em] text-mute text-left" @click="resetFiltri">Azzera filtri</button>
        </div>
      </div>

      <!-- Totali -->
      <div class="px-4 grid grid-cols-2 gap-3">
        <div class="bg-card rounded-[28px] shadow-float px-5 py-4">
          <div class="font-label text-[11px] uppercase tracking-[0.18em] text-mute flex items-center gap-2">
            <span class="h-2 w-2 rounded-full bg-uscite" />Uscite
          </div>
          <div class="font-display text-3xl mt-1">€{{ f2(totaleUscite) }}</div>
        </div>
        <div class="bg-card rounded-[28px] shadow-float px-5 py-4">
          <div class="font-label text-[11px] uppercase tracking-[0.18em] text-mute flex items-center gap-2">
            <span class="h-2 w-2 rounded-full bg-entrate" />Entrate
          </div>
          <div class="font-display text-3xl mt-1">€{{ f2(totaleEntrate) }}</div>
        </div>
      </div>

      <!-- Lista -->
      <div class="px-4 flex flex-col gap-2.5">
        <div v-if="vociFiltrate.length === 0" class="font-label text-[11px] uppercase tracking-[0.18em] text-mute text-center py-10">Nessuna voce</div>
        <button v-for="v in vociFiltrate" :key="v.kind + v.id"
          class="bg-card rounded-[24px] shadow-float px-4 py-3.5 flex items-center gap-3 text-left w-full"
          @click="apriDettaglio(v)">
          <div class="h-11 w-11 rounded-full bg-paper flex items-center justify-center text-xl shrink-0">
            {{ v.categories?.icon || (v.kind === 'spesa' ? '📦' : '💰') }}
          </div>
          <div class="flex-1 min-w-0">
            <div class="font-medium truncate">{{ v.descrizione || v.categories?.name }}</div>
            <div class="text-mute text-sm truncate">
              {{ formatData(v.data) }} · {{ nomeChi(v) }}
              <span v-if="v.kind === 'spesa' && members.length > 1"> · {{ v.ambito === 'privata' ? 'privata' : 'condivisa' }}</span>
            </div>
          </div>
          <div class="font-display text-xl shrink-0 flex items-center gap-1.5">
            <span v-if="v.kind === 'guadagno'" class="h-2 w-2 rounded-full bg-entrate" />
            {{ v.kind === 'guadagno' ? '+' : '' }}€{{ f2(v.importo) }}
          </div>
        </button>
      </div>
    </div>

    <!-- Dettaglio / modifica -->
    <div v-if="sel" class="fixed inset-0 bg-black/50 z-50 flex items-end" @click.self="chiudi">
      <div class="bg-paper rounded-t-[32px] w-full max-h-[90vh] overflow-y-auto px-4 pt-5 pb-10 flex flex-col gap-5 shadow-float">
        <div class="flex justify-between items-center">
          <h2 class="font-display text-2xl">{{ sel.kind === 'spesa' ? 'Uscita' : 'Entrata' }}</h2>
          <button class="h-10 px-4 rounded-full bg-card border border-line font-label text-[11px] uppercase tracking-[0.18em] text-mute" @click="chiudi">Chiudi</button>
        </div>

        <div class="hero-grad rounded-[28px] px-5 py-4 flex items-center gap-2">
          <span class="font-display text-3xl text-mute">€</span>
          <input v-model="edit.importo" type="text" inputmode="decimal"
            class="bg-transparent text-ink font-display text-5xl leading-none w-full outline-none" />
        </div>

        <div v-if="members.length > 1">
          <label class="font-label text-[11px] uppercase tracking-[0.18em] text-mute mb-2 block px-1">
            {{ sel.kind === 'guadagno' ? 'Chi ha guadagnato' : 'Chi ha pagato' }}
          </label>
          <div class="flex flex-wrap gap-2">
            <button v-for="m in members" :key="m.user_id"
              :class="edit.pagatoreTipo === 'membro' && edit.chi === m.user_id ? 'bg-nav text-navfg' : 'bg-card border border-line text-mute'"
              class="rounded-full px-5 py-3 text-sm font-medium" @click="edit.pagatoreTipo = 'membro'; edit.chi = m.user_id">{{ m.display_name }}</button>
            <button v-if="sel.kind === 'spesa' && household?.has_conto_comune && edit.ambito === 'condivisa'"
              :class="edit.pagatoreTipo === 'comune' ? 'bg-nav text-navfg' : 'bg-card border border-line text-mute'"
              class="rounded-full px-5 py-3 text-sm font-medium" @click="edit.pagatoreTipo = 'comune'; edit.chi = ''">Comune</button>
          </div>
        </div>

        <div v-if="sel.kind === 'spesa' && members.length > 1">
          <label class="font-label text-[11px] uppercase tracking-[0.18em] text-mute mb-2 block px-1">Ambito</label>
          <div class="flex gap-2">
            <button :class="edit.ambito === 'condivisa' ? 'bg-nav text-navfg' : 'bg-card border border-line text-mute'"
              class="rounded-full px-5 py-3 text-sm font-medium flex-1 flex items-center justify-center gap-2" @click="edit.ambito = 'condivisa'">
              <span class="h-2 w-2 rounded-full bg-condivisa" />Condivisa
            </button>
            <button :class="edit.ambito === 'privata' ? 'bg-nav text-navfg' : 'bg-card border border-line text-mute'"
              class="rounded-full px-5 py-3 text-sm font-medium flex-1 flex items-center justify-center gap-2" @click="cambiaAPrivata">
              <span class="h-2 w-2 rounded-full bg-privata" />Privata
            </button>
          </div>
          <p v-if="sel.ambito === 'privata' && edit.ambito === 'condivisa'" class="text-mute text-xs mt-2 px-1">
            Resa condivisa: resta nel mese della sua data originale, cambia solo come conta nel saldo.
          </p>
        </div>

        <div v-if="sel.kind === 'spesa' && edit.ambito === 'privata' && members.length > 1">
          <label class="font-label text-[11px] uppercase tracking-[0.18em] text-mute mb-2 block px-1">Per chi</label>
          <div class="flex flex-wrap gap-2">
            <button v-for="m in members" :key="m.user_id"
              :class="edit.perChi === m.user_id ? 'bg-nav text-navfg' : 'bg-card border border-line text-mute'"
              class="rounded-full px-5 py-3 text-sm font-medium" @click="edit.perChi = m.user_id">{{ m.display_name }}</button>
          </div>
        </div>

        <div>
          <label class="font-label text-[11px] uppercase tracking-[0.18em] text-mute mb-2 block px-1">Categoria</label>
          <div class="flex flex-wrap gap-2">
            <button v-for="c in categorieEdit" :key="c.id"
              :class="edit.categoriaId === c.id ? 'bg-nav text-navfg' : 'bg-card border border-line text-mute'"
              class="rounded-full px-3.5 py-2 text-sm" @click="edit.categoriaId = c.id">{{ c.icon }} {{ c.name }}</button>
          </div>
        </div>

        <div>
          <label class="font-label text-[11px] uppercase tracking-[0.18em] text-mute mb-2 block px-1">Descrizione</label>
          <input v-model="edit.descrizione" type="text"
            class="w-full bg-card border border-line rounded-2xl px-4 py-3.5 text-ink outline-none focus:border-ink" />
        </div>

        <div>
          <label class="font-label text-[11px] uppercase tracking-[0.18em] text-mute mb-2 block px-1">Data</label>
          <input v-model="edit.data" type="date"
            class="w-full bg-card border border-line rounded-2xl px-4 py-3.5 text-ink outline-none focus:border-ink" />
        </div>

        <p v-if="editError" class="text-ink text-sm flex items-center gap-2 px-1">
          <span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ editError }}
        </p>

        <button :disabled="salvando" class="plus-grad text-solid shadow-float font-label text-[12px] uppercase tracking-[0.18em] py-4 rounded-full disabled:opacity-40" @click="salva">
          {{ salvando ? 'Salvataggio…' : 'Salva modifiche' }}
        </button>

        <button v-if="puoRivelare" class="bg-card border border-line text-ink font-medium py-3.5 rounded-full" @click="rivela">
          Rivela al partner (irreversibile)
        </button>

        <button class="font-label text-[11px] uppercase tracking-[0.18em] text-mute text-center underline underline-offset-4" @click="elimina">Elimina</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const { household, members, loading, loadHousehold } = useHousehold()

const f2 = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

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
