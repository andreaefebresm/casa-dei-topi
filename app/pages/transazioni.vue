<template>
  <div class="min-h-screen app-bg text-ink font-sans pb-40">

    <div v-if="loading" class="flex items-center justify-center p-12">
      <div class="font-label text-[11px] uppercase tracking-[0.18em] text-mute">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-[3px] px-2 pt-4">

      <h1 class="font-display text-[32px] leading-none pb-6">Movimenti</h1>

      <!-- mese -->
      <div class="flex items-center justify-between">
        <button type="button" aria-label="Mese precedente" class="h-11 w-11 flex items-center justify-center" @click="prevMese">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
        </button>
        <span class="font-label text-[13px] uppercase tracking-[0.08em]">{{ cercaTesto.trim() ? 'Tutto lo storico' : meseLabel }}</span>
        <button type="button" aria-label="Mese successivo" class="h-11 w-11 flex items-center justify-center" @click="nextMese">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </button>
      </div>

      <!-- ricerca + filtri -->
      <div class="flex gap-[3px]">
        <input v-model="cercaTesto" type="text" placeholder="Cerca in tutto lo storico" aria-label="Cerca in tutto lo storico"
          class="h-[54px] min-w-0 flex-1 bg-card rounded-[20px] px-5 text-[15px] text-ink placeholder:text-mute outline-none" />
        <button type="button" :aria-expanded="filtriAperti"
          class="h-[54px] px-5 rounded-[20px] text-[15px]"
          :class="filtriAttivi ? 'bg-giallo text-black' : 'bg-card text-ink'"
          @click="filtriAperti = !filtriAperti">Filtri</button>
      </div>

      <section v-if="filtriAperti" class="bg-card rounded-[28px] p-5 flex flex-col gap-4">
        <div class="flex flex-wrap gap-2">
          <button v-for="o in opzioniTipo" :key="o.v" type="button"
            :class="fTipo === o.v ? 'bg-giallo text-black' : 'bg-paper text-ink'"
            class="rounded-full px-4 py-2.5 text-[14px]" @click="fTipo = o.v">{{ o.l }}</button>
        </div>
        <div v-if="members.length > 1" class="flex flex-wrap gap-2">
          <button type="button"
            :class="fChi === '' ? 'bg-giallo text-black' : 'bg-paper text-ink'"
            class="rounded-full px-4 py-2.5 text-[14px]" @click="fChi = ''">Tutti</button>
          <button v-for="m in members" :key="m.user_id" type="button"
            :class="fChi === m.user_id ? 'bg-giallo text-black' : 'bg-paper text-ink'"
            class="rounded-full px-4 py-2.5 text-[14px]" @click="fChi = m.user_id">{{ m.display_name }}</button>
        </div>
        <div v-if="members.length > 1" class="flex flex-wrap gap-2">
          <button v-for="o in opzioniAmbito" :key="o.v" type="button"
            :class="fAmbito === o.v ? 'bg-giallo text-black' : 'bg-paper text-ink'"
            class="rounded-full px-4 py-2.5 text-[14px]" @click="fAmbito = o.v">{{ o.l }}</button>
        </div>
        <select v-model="fCategoria" aria-label="Categoria"
          class="bg-paper rounded-2xl px-4 py-3.5 text-ink outline-none border border-transparent focus:border-ink">
          <option value="">Tutte le categorie</option>
          <option v-for="c in categorie" :key="c.id" :value="c.id">{{ c.icon }} {{ c.name }}</option>
        </select>
        <button type="button" class="text-left text-[13px] uppercase tracking-[0.04em] underline underline-offset-4" @click="resetFiltri">Azzera filtri</button>
      </section>

      <!-- totali -->
      <div class="grid grid-cols-2 gap-[3px]">
        <section class="bg-card rounded-[28px] p-5">
          <div class="font-label text-[13px] uppercase tracking-[0.04em]">Uscite</div>
          <div class="font-display text-[28px] leading-none mt-4 whitespace-nowrap">€{{ f2(totaleUscite) }}</div>
        </section>
        <section class="bg-card rounded-[28px] p-5">
          <div class="font-label text-[13px] uppercase tracking-[0.04em]">Entrate</div>
          <div class="font-display text-[28px] leading-none mt-4 whitespace-nowrap">€{{ f2(totaleEntrate) }}</div>
        </section>
      </div>

      <!-- lista -->
      <section class="bg-card rounded-[28px] px-5 py-2">
        <p v-if="errore" class="py-4 text-[14px] flex items-center gap-2">
          <span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ errore }}
        </p>
        <p v-else-if="vociFiltrate.length === 0" class="py-8 text-center text-[14px] text-mute">Nessuna voce</p>
        <button v-for="(v, i) in vociFiltrate" :key="v.kind + v.id" type="button"
          class="w-full text-left flex items-center gap-3 py-3.5"
          :class="i < vociFiltrate.length - 1 ? 'border-b border-line' : ''"
          @click="apriDettaglio(v)">
          <div class="h-11 w-11 rounded-full bg-paper flex items-center justify-center text-xl shrink-0">
            {{ v.categories?.icon || (v.kind === 'spesa' ? '📦' : '💰') }}
          </div>
          <div class="flex-1 min-w-0">
            <div class="truncate">{{ v.descrizione || v.categories?.name }}</div>
            <div class="text-mute text-[13px] truncate">
              {{ formatData(v.data) }} · {{ nomeChi(v) }}<template v-if="v.kind === 'spesa' && members.length > 1"> · {{ v.ambito === 'privata' ? 'privata' : 'condivisa' }}</template>
            </div>
          </div>
          <div class="font-display text-[20px] shrink-0 whitespace-nowrap">
            {{ v.kind === 'guadagno' ? '+' : '' }}€{{ f2(v.importo) }}
          </div>
        </button>
      </section>
    </div>

    <!-- dettaglio / modifica -->
    <div v-if="sel" class="fixed inset-0 bg-black/50 z-[60] flex items-end justify-center" @click.self="chiudi">
      <div class="bg-paper rounded-t-[32px] w-full max-w-[480px] max-h-[90vh] overflow-y-auto px-2 pt-5 pb-10 flex flex-col gap-[3px]">

        <div class="flex justify-between items-center px-3 pb-3">
          <h2 class="font-display text-[28px] leading-none">{{ sel.kind === 'spesa' ? 'Uscita' : 'Entrata' }}</h2>
          <button type="button" class="h-11 px-5 rounded-full bg-card text-[14px]" @click="chiudi">Chiudi</button>
        </div>

        <section class="bg-card rounded-[28px] p-5 flex items-center gap-2">
          <span class="font-display text-[32px] text-mute">€</span>
          <input v-model="edit.importo" type="text" inputmode="decimal" aria-label="Importo"
            class="bg-transparent text-ink font-display text-[44px] leading-none w-full outline-none" />
        </section>

        <section v-if="members.length > 1" class="bg-card rounded-[28px] p-5">
          <div class="font-label text-[13px] uppercase tracking-[0.04em] mb-3">
            {{ sel.kind === 'guadagno' ? 'Chi ha guadagnato' : 'Chi ha pagato' }}
          </div>
          <div class="flex flex-wrap gap-2">
            <button v-for="m in members" :key="m.user_id" type="button"
              :class="edit.pagatoreTipo === 'membro' && edit.chi === m.user_id ? 'bg-giallo text-black' : 'bg-paper text-ink'"
              class="rounded-full px-5 py-3 text-[14px]" @click="edit.pagatoreTipo = 'membro'; edit.chi = m.user_id">{{ m.display_name }}</button>
            <button v-if="sel.kind === 'spesa' && household?.has_conto_comune && edit.ambito === 'condivisa'" type="button"
              :class="edit.pagatoreTipo === 'comune' ? 'bg-giallo text-black' : 'bg-paper text-ink'"
              class="rounded-full px-5 py-3 text-[14px]" @click="edit.pagatoreTipo = 'comune'; edit.chi = ''">Comune</button>
          </div>
        </section>

        <section v-if="sel.kind === 'spesa' && members.length > 1" class="bg-card rounded-[28px] p-5">
          <div class="font-label text-[13px] uppercase tracking-[0.04em] mb-3">Ambito</div>
          <div class="flex gap-2">
            <button type="button" :class="edit.ambito === 'condivisa' ? 'bg-giallo text-black' : 'bg-paper text-ink'"
              class="rounded-full px-5 py-3 text-[14px] flex-1" @click="edit.ambito = 'condivisa'">Condivisa</button>
            <button type="button" :class="edit.ambito === 'privata' ? 'bg-giallo text-black' : 'bg-paper text-ink'"
              class="rounded-full px-5 py-3 text-[14px] flex-1" @click="cambiaAPrivata">Privata</button>
          </div>
          <p v-if="sel.ambito === 'privata' && edit.ambito === 'condivisa'" class="text-mute text-[13px] mt-3">
            Resa condivisa: resta nel mese della sua data originale, cambia solo come conta nel saldo.
          </p>
        </section>

        <section v-if="sel.kind === 'spesa' && edit.ambito === 'privata' && members.length > 1" class="bg-card rounded-[28px] p-5">
          <div class="font-label text-[13px] uppercase tracking-[0.04em] mb-3">Per chi</div>
          <div class="flex flex-wrap gap-2">
            <button v-for="m in members" :key="m.user_id" type="button"
              :class="edit.perChi === m.user_id ? 'bg-giallo text-black' : 'bg-paper text-ink'"
              class="rounded-full px-5 py-3 text-[14px]" @click="edit.perChi = m.user_id">{{ m.display_name }}</button>
          </div>
        </section>

        <section class="bg-card rounded-[28px] p-5">
          <div class="font-label text-[13px] uppercase tracking-[0.04em] mb-3">Categoria</div>
          <div class="flex flex-wrap gap-2">
            <button v-for="c in categorieEdit" :key="c.id" type="button"
              :class="edit.categoriaId === c.id ? 'bg-giallo text-black' : 'bg-paper text-ink'"
              class="rounded-full px-4 py-2.5 text-[14px]" @click="edit.categoriaId = c.id">{{ c.icon }} {{ c.name }}</button>
          </div>
        </section>

        <section class="bg-card rounded-[28px] p-5">
          <label class="font-label text-[13px] uppercase tracking-[0.04em] mb-3 block" for="mv-desc">Descrizione</label>
          <input id="mv-desc" v-model="edit.descrizione" type="text"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink outline-none border border-transparent focus:border-ink" />
        </section>

        <section class="bg-card rounded-[28px] p-5">
          <label class="font-label text-[13px] uppercase tracking-[0.04em] mb-3 block" for="mv-data">Data</label>
          <input id="mv-data" v-model="edit.data" type="date"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink outline-none border border-transparent focus:border-ink" />
        </section>

        <p v-if="editError" class="text-[14px] flex items-center gap-2 px-3 py-3">
          <span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ editError }}
        </p>

        <button type="button" :disabled="salvando"
          class="mt-3 h-14 rounded-full bg-ink text-paper text-[14px] uppercase tracking-[0.08em] disabled:opacity-40" @click="salva">
          {{ salvando ? 'Salvataggio…' : 'Salva modifiche' }}
        </button>

        <button v-if="puoRivelare" type="button" class="h-14 rounded-full bg-card text-ink text-[14px]" @click="rivela">
          Rivela al partner (irreversibile)
        </button>

        <button type="button" class="py-4 text-center text-[13px] uppercase tracking-[0.04em] underline underline-offset-4" @click="elimina">Elimina</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const route = useRoute()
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
const errore = ref('')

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

// Supabase restituisce al massimo 1000 righe per richiesta: si legge a blocchi
async function leggiTutto(tabella: 'spese' | 'guadagni', hid: string): Promise<any[]> {
  const righe: any[] = []
  const PAGINA = 1000
  for (let da = 0; ; da += PAGINA) {
    const { data, error } = await (supabase as any).from(tabella)
      .select('*, categories(name, icon)')
      .eq('household_id', hid).eq('arch', false)
      .order('data', { ascending: false }).order('id')
      .range(da, da + PAGINA - 1)
    if (error) { errore.value = error.message; break }
    if (!data) break
    righe.push(...data)
    if (data.length < PAGINA) break
  }
  return righe
}

async function loadDati() {
  if (!household.value) return
  const hid = household.value.id
  errore.value = ''
  const [s, g] = await Promise.all([leggiTutto('spese', hid), leggiTutto('guadagni', hid)])
  const spese = s.map((x: any) => ({ ...x, kind: 'spesa', chi: x.chi_paga }))
  const guadagni = g.map((x: any) => ({ ...x, kind: 'guadagno', chi: x.chi_guadagna, pagatore_tipo: 'membro' }))
  voci.value = [...spese, ...guadagni].sort((a, b) => b.data.localeCompare(a.data))
}

// parametri dall'indirizzo: ?mese=2026-10&categoria=<id>&ambito=condivisa
function applicaQuery() {
  const m = typeof route.query.mese === 'string' ? /^(\d{4})-(\d{2})$/.exec(route.query.mese) : null
  if (m) {
    viewYear.value = Number(m[1])
    viewMonth.value = Number(m[2]) - 1
  }
  const cat = typeof route.query.categoria === 'string' ? route.query.categoria : ''
  if (cat) {
    fCategoria.value = cat
    fTipo.value = 'spesa'
  }
  const amb = route.query.ambito
  if (amb === 'condivisa' || amb === 'privata') fAmbito.value = amb
  if (cat || amb) filtriAperti.value = true
}

onMounted(async () => {
  await loadHousehold()
  const { data: { session } } = await supabase.auth.getSession()
  miaId.value = session?.user?.id || ''
  const { data: cats } = await supabase.from('categories').select('*')
    .eq('household_id', household.value?.id) as any
  categorie.value = (cats || []).filter((c: any) => !c.is_hidden)
  applicaQuery()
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
  const amt = parseFloat(edit.importo.replace(',', '.').replace(/[^0-9.-]/g, ''))
  if (!amt) { editError.value = 'Importo non valido'; return }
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
