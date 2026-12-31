<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">

    <div v-if="loading" class="flex items-center justify-center p-12">
      <div class="font-label text-[11px] uppercase tracking-[0.18em] text-fg-muted">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-3 px-3 pt-4">

      <AppHeader title="Movimenti" :count="vociFiltrate.length" />

      <!-- mese -->
      <div class="flex items-center justify-between">
        <button type="button" aria-label="Mese precedente" class="h-11 w-11 flex items-center justify-center" @click="prevMese">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
        </button>
        <span class="font-label text-[13px] uppercase tracking-[0.06em]">{{ cercaTesto.trim() ? 'Tutto lo storico' : meseLabel }}</span>
        <button type="button" aria-label="Mese successivo" class="h-11 w-11 flex items-center justify-center" @click="nextMese">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
        </button>
      </div>

      <!-- ricerca + filtri -->
      <div class="flex gap-2">
        <input v-model="cercaTesto" type="text" placeholder="Cerca in tutto lo storico" aria-label="Cerca in tutto lo storico"
          class="field min-w-0 flex-1" />
        <button type="button" :aria-expanded="filtriAperti"
          class="h-12 px-5 rounded-full text-[15px] font-medium"
          :class="filtriAttivi ? 'bg-primary text-primary-fg' : 'bg-surface text-fg border border-border'"
          @click="filtriAperti = !filtriAperti">Filtri</button>
      </div>

      <section v-if="filtriAperti" class="card p-5 flex flex-col gap-4">
        <div class="flex flex-wrap gap-2">
          <button v-for="o in opzioniTipo" :key="o.v" type="button" :aria-pressed="fTipo === o.v"
            :class="fTipo === o.v ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
            class="rounded-full px-4 py-2.5 text-[14px]" @click="fTipo = o.v">{{ o.l }}</button>
        </div>
        <div v-if="members.length > 1" class="flex flex-wrap gap-2">
          <button type="button" :aria-pressed="fChi === ''"
            :class="fChi === '' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
            class="rounded-full px-4 py-2.5 text-[14px]" @click="fChi = ''">Tutti</button>
          <button v-for="m in members" :key="m.user_id" type="button" :aria-pressed="fChi === m.user_id"
            :class="fChi === m.user_id ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
            class="rounded-full pl-2.5 pr-4 py-2.5 text-[14px] inline-flex items-center gap-2" @click="fChi = m.user_id"><SegnoPersona :id="m.user_id" />{{ m.display_name }}</button>
        </div>
        <div v-if="members.length > 1" class="flex flex-wrap gap-2">
          <button v-for="o in opzioniAmbito" :key="o.v" type="button" :aria-pressed="fAmbito === o.v"
            :class="fAmbito === o.v ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
            class="rounded-full px-4 py-2.5 text-[14px]" @click="fAmbito = o.v">{{ o.l }}</button>
        </div>
        <select v-model="fCategoria" aria-label="Categoria" class="field">
          <option value="">Tutte le categorie</option>
          <option v-for="c in categorie" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
        <button type="button" class="text-left text-[13px] underline underline-offset-4 text-fg-muted" @click="resetFiltri">Azzera filtri</button>
      </section>

      <!-- totali -->
      <div class="grid grid-cols-2 gap-3">
        <section class="blocco-lilac">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Uscite</div>
          <div class="cifra text-[30px] mt-4 whitespace-nowrap">€{{ f2(totaleUscite) }}</div>
        </section>
        <section class="blocco-sage">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Entrate</div>
          <div class="cifra text-[30px] mt-4 whitespace-nowrap">€{{ f2(totaleEntrate) }}</div>
        </section>
      </div>

      <!-- dove vanno i soldi + grafici -->
      <section class="card p-5">
        <div class="flex items-center justify-between">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Dove vanno</div>
          <NuxtLink :to="`/report?mese=${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`" class="freccia">Andamento</NuxtLink>
        </div>
        <p v-if="doveVanno.length === 0" class="mt-3 text-[14px] text-fg-muted">Nessuna uscita.</p>
        <div v-for="c in doveVanno" :key="c.id" class="mt-3">
          <div class="flex justify-between text-[14px]"><span class="truncate">{{ c.nome }}</span><span class="whitespace-nowrap">€{{ f2(c.tot) }}</span></div>
          <div class="h-1.5 rounded-full bg-fg/10 overflow-hidden mt-1.5">
            <div class="h-full rounded-full bg-fg" :style="{ width: `${(c.tot / (doveVanno[0]?.tot || 1)) * 100}%` }" />
          </div>
        </div>
      </section>

      <!-- lista -->
      <section class="card px-5 py-2">
        <p v-if="errore" class="py-4 text-[14px] flex items-center gap-2">
          <span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errore }}
        </p>
        <p v-else-if="vociFiltrate.length === 0" class="py-8 text-center text-[14px] text-fg-muted">Nessuna voce</p>

        <template v-for="(v, i) in vociFiltrate" :key="v.kind + v.id">
          <!-- trasferimenti e rettifiche: solo lettura, fuori dai totali -->
          <div v-if="v.kind === 'trasferimento' || v.kind === 'rettifica'"
            class="w-full flex items-center gap-3 py-3.5"
            :class="i < vociFiltrate.length - 1 ? 'border-b border-border' : ''">
            <div class="h-11 w-11 rounded-full bg-surface-muted flex items-center justify-center text-fg-muted shrink-0">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path v-if="v.kind === 'trasferimento'" d="M7 7h12M15 3l4 4-4 4M17 17H5M9 13l-4 4 4 4"/>
                <path v-else d="M12 5v14M5 12h14"/>
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <div class="truncate text-fg-muted">{{ v.titolo }}</div>
              <div class="text-fg-muted text-[13px] truncate">{{ formatData(v.data) }} · {{ v.kind === 'trasferimento' ? 'tra i tuoi conti' : `correzione del saldo${v.conto ? ` · ${v.conto}` : ''}` }}</div>
            </div>
            <div class="font-display text-[20px] shrink-0 whitespace-nowrap text-fg-muted">
              {{ v.kind === 'rettifica' ? (v.importo > 0 ? '+' : '−') : '' }}€{{ f2(Math.abs(v.importo)) }}
            </div>
          </div>

          <button v-else type="button"
            class="w-full text-left flex items-center gap-3 py-3.5"
            :class="i < vociFiltrate.length - 1 ? 'border-b border-border' : ''"
            @click="apriDettaglio(v)">
            <IconaCategoria :nome="v.categories?.name" :emoji="v.categories?.icon" :entrata="v.kind === 'guadagno'" :size="44" />
            <div class="flex-1 min-w-0">
              <div class="truncate">{{ v.descrizione || v.categories?.name }}</div>
              <div class="text-fg-muted text-[13px] flex flex-wrap items-center gap-1 mt-0.5">
                <span class="mr-0.5">{{ formatData(v.data) }}</span>
                <PillPersona v-if="members.length > 1" :id="v.chi" :comune="v.pagatore_tipo === 'comune'" />
                <span v-if="v.kind === 'spesa' && members.length > 1" class="tag"
                  :class="v.ambito === 'privata' ? 'bg-acc-lilac' : 'bg-acc-sage'">{{ v.ambito === 'privata' ? 'privata' : 'condivisa' }}</span>
                <span v-if="v.ricorrente_id" class="tag bg-acc-sand">ricorrente</span>
                <span v-if="nomeConto(v.conto_id)" class="tag bg-acc-lime">{{ nomeConto(v.conto_id) }}</span>
              </div>
            </div>
            <div class="font-display text-[20px] shrink-0 whitespace-nowrap">
              {{ v.kind === 'guadagno' ? '+' : '' }}€{{ f2(v.importo) }}
            </div>
          </button>
        </template>
      </section>
    </div>

    <!-- dettaglio / modifica -->
    <BottomSheet :open="!!sel" :title="sel?.kind === 'guadagno' ? 'Entrata' : 'Uscita'" @close="chiudi">
      <div v-if="sel" class="flex flex-col gap-3">

        <div class="flex items-center gap-2">
          <span class="font-display text-[32px] text-fg-muted">€</span>
          <input v-model="edit.importo" type="text" inputmode="decimal" aria-label="Importo"
            class="bg-transparent text-fg cifra text-[50px] w-full outline-none" />
        </div>

        <p v-if="sel.ricorrente_id" class="text-[13px] text-fg-muted">
          Questa voce è stata creata da una ricorrenza. Modificarla non cambia le prossime: per quello vai in Ricorrenti.
        </p>

        <div v-if="members.length > 1">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-2">
            {{ sel.kind === 'guadagno' ? 'Chi ha guadagnato' : 'Chi ha pagato' }}
          </div>
          <div class="flex flex-wrap gap-2">
            <button v-for="m in members" :key="m.user_id" type="button"
              :aria-pressed="edit.pagatoreTipo === 'membro' && edit.chi === m.user_id"
              :class="edit.pagatoreTipo === 'membro' && edit.chi === m.user_id ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full pl-3 pr-5 py-3 text-[14px] inline-flex items-center gap-2" @click="edit.pagatoreTipo = 'membro'; edit.chi = m.user_id"><SegnoPersona :id="m.user_id" />{{ m.display_name }}</button>
            <button v-if="sel.kind === 'spesa' && household?.has_conto_comune && edit.ambito === 'condivisa'" type="button"
              :aria-pressed="edit.pagatoreTipo === 'comune'"
              :class="edit.pagatoreTipo === 'comune' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full pl-3 pr-5 py-3 text-[14px] inline-flex items-center gap-2" @click="edit.pagatoreTipo = 'comune'; edit.chi = ''"><SegnoPersona comune />Comune</button>
          </div>
        </div>

        <div v-if="puoScegliereConto">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-2">{{ sel.kind === 'guadagno' ? 'Va su' : 'Pagata con' }}</div>
          <div class="flex flex-wrap gap-2">
            <button v-for="c in contiEdit" :key="c.id" type="button" :aria-pressed="edit.contoId === c.id"
              :class="edit.contoId === c.id ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full px-5 py-3 text-[14px]" @click="edit.contoId = c.id">{{ c.nome }}</button>
          </div>
        </div>

        <div v-if="sel.kind === 'spesa' && members.length > 1">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-2">Ambito</div>
          <div class="flex gap-2">
            <button type="button" :aria-pressed="edit.ambito === 'condivisa'"
              :class="edit.ambito === 'condivisa' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full px-5 py-3 text-[14px] flex-1" @click="edit.ambito = 'condivisa'">Condivisa</button>
            <button type="button" :aria-pressed="edit.ambito === 'privata'"
              :class="edit.ambito === 'privata' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full px-5 py-3 text-[14px] flex-1" @click="cambiaAPrivata">Privata</button>
          </div>
          <p v-if="sel.ambito === 'privata' && edit.ambito === 'condivisa'" class="text-fg-muted text-[13px] mt-3">
            Resa condivisa: resta nel mese della sua data originale, cambia solo come conta nel saldo.
          </p>
        </div>

        <div v-if="sel.kind === 'spesa' && edit.ambito === 'privata' && members.length > 1">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-2">Per chi</div>
          <div class="flex flex-wrap gap-2">
            <button v-for="m in members" :key="m.user_id" type="button" :aria-pressed="edit.perChi === m.user_id"
              :class="edit.perChi === m.user_id ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full pl-3 pr-5 py-3 text-[14px] inline-flex items-center gap-2" @click="edit.perChi = m.user_id"><SegnoPersona :id="m.user_id" />{{ m.display_name }}</button>
          </div>
        </div>

        <div>
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-2">Categoria</div>
          <div class="flex flex-wrap gap-2">
            <button v-for="c in categorieEdit" :key="c.id" type="button" :aria-pressed="edit.categoriaId === c.id"
              :class="edit.categoriaId === c.id ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full pl-1.5 pr-4 py-1.5 text-[14px] inline-flex items-center gap-2" @click="edit.categoriaId = c.id"><span class="chip-ico"><IconaCategoria :nome="c.name" :emoji="c.icon" :entrata="sel?.kind === 'guadagno'" :size="28" /></span>{{ c.name }}</button>
          </div>
        </div>

        <div>
          <label class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-2 block" for="mv-desc">Descrizione</label>
          <input id="mv-desc" v-model="edit.descrizione" type="text" class="field" />
        </div>

        <div>
          <label class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-2 block" for="mv-data">Data</label>
          <input id="mv-data" v-model="edit.data" type="date" class="field" />
        </div>

        <p v-if="editError" class="text-[14px] flex items-center gap-2">
          <span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ editError }}
        </p>

        <button type="button" :disabled="salvando" class="btn-primary w-full disabled:opacity-40" @click="salva">
          {{ salvando ? 'Salvataggio…' : 'Salva modifiche' }}
        </button>

        <button v-if="puoRivelare" type="button" class="btn-secondary w-full" @click="rivela">
          Rivela al partner (irreversibile)
        </button>

        <button type="button" class="py-3 text-center text-[13px] text-fg-muted underline underline-offset-4" @click="elimina">Elimina</button>
      </div>
    </BottomSheet>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const route = useRoute()
const { household, members, loading, loadHousehold } = useHousehold()
const { caricaConti } = useConti()

const f2 = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const MESI = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre']
const now = new Date()
const viewMonth = ref(now.getMonth())
const viewYear = ref(now.getFullYear())
const meseLabel = computed(() => `${MESI[viewMonth.value]} ${viewYear.value}`)

const voci = ref<any[]>([])
const categorie = ref<any[]>([])
const miaId = ref('')
// i miei conti, anche quelli chiusi: servono ai nomi dei movimenti vecchi
const conti = ref<any[]>([])
const nomeConto = (id: string | null | undefined) =>
  id ? conti.value.find(c => c.id === id && c.tipo !== 'corrente')?.nome ?? '' : ''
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
  return new Date(`${d.slice(0, 10)}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
}
// "YYYY-MM-DD" → anno e mese senza fusi orari
const annoMese = (d: string) => {
  const [y = 0, m = 1] = d.slice(0, 10).split('-').map(Number)
  return { y, m: m - 1 }
}

// con "Nascoste" le spese private e le entrate dell'altra persona non si mostrano (regola in utils/privacy)
const vociVisibili = computed(() => {
  const nascoste = privateNascoste(household.value)
  return voci.value.filter(v =>
    v.kind === 'spesa' ? vedoSpesa(v, miaId.value, nascoste)
      : v.kind === 'guadagno' ? vedoEntrata(v, miaId.value, nascoste)
        : true)
})

const vociFiltrate = computed(() => {
  const q = cercaTesto.value.trim().toLowerCase()
  // trasferimenti e rettifiche appaiono solo senza filtri che non li riguardano
  const soloReali = !!(fTipo.value || fChi.value || fAmbito.value || fCategoria.value)
  return vociVisibili.value.filter(v => {
    const speciale = v.kind === 'trasferimento' || v.kind === 'rettifica'
    if (speciale && soloReali) return false
    if (q) {
      const testo = speciale
        ? `${v.titolo} ${v.nota || ''}`.toLowerCase()
        : `${v.descrizione || ''} ${v.categories?.name || ''}`.toLowerCase()
      if (!testo.includes(q)) return false
    } else {
      const { y, m } = annoMese(v.data)
      if (m !== viewMonth.value || y !== viewYear.value) return false
    }
    if (speciale) return true
    if (fTipo.value && v.kind !== fTipo.value) return false
    if (fChi.value && v.chi !== fChi.value) return false
    if (fAmbito.value && !(v.kind === 'spesa' && v.ambito === fAmbito.value)) return false
    if (fCategoria.value && v.categoria_id !== fCategoria.value) return false
    return true
  })
})

// i trasferimenti e le rettifiche non sono né spese né guadagni: restano fuori dai totali
const totaleUscite = computed(() => vociFiltrate.value.filter(v => v.kind === 'spesa').reduce((s, v) => s + Number(v.importo), 0))
const totaleEntrate = computed(() => vociFiltrate.value.filter(v => v.kind === 'guadagno').reduce((s, v) => s + Number(v.importo), 0))

// le prime 5 categorie di uscita della vista attuale
const doveVanno = computed(() => {
  const m = new Map<string, { id: string; nome: string; tot: number }>()
  for (const v of vociFiltrate.value) {
    if (v.kind !== 'spesa') continue
    const id = v.categoria_id || 'nessuna'
    const r = m.get(id) ?? { id, nome: v.categories?.name || 'Senza categoria', tot: 0 }
    r.tot += Number(v.importo)
    m.set(id, r)
  }
  return [...m.values()].sort((a, b) => b.tot - a.tot).slice(0, 5)
})

// Supabase restituisce al massimo 1000 righe per richiesta: si legge a blocchi
async function leggiTutto(tabella: 'spese' | 'guadagni', hid: string): Promise<any[]> {
  const righe: any[] = []
  const PAGINA = 1000
  for (let da = 0; ; da += PAGINA) {
    const { data, error } = await (supabase as any).from(tabella)
      .select('*, categories(name, icon)')
      .eq('household_id', hid)
      .order('data', { ascending: false }).order('id')
      .range(da, da + PAGINA - 1)
    if (error) { errore.value = error.message; break }
    if (!data) break
    righe.push(...data)
    if (data.length < PAGINA) break
  }
  return righe
}

// trasferimenti e rettifiche dei miei conti (se le tabelle mancano, la lista funziona senza)
async function leggiMovimentiConti(hid: string): Promise<any[]> {
  try {
    conti.value = await caricaConti(hid, miaId.value, true)
    const ids = conti.value.map((c: any) => c.id)
    if (!ids.length) return []
    const conto = (id: string) => conti.value.find((c: any) => c.id === id)
    const [t, r] = await Promise.all([
      (supabase as any).from('trasferimenti').select('id, da_conto, a_conto, importo, data, nota')
        .or(ids.map((i: string) => `da_conto.eq.${i},a_conto.eq.${i}`).join(',')),
      (supabase as any).from('rettifiche').select('id, conto_id, importo, data, nota').in('conto_id', ids)
    ])
    const out: any[] = []
    for (const x of t.data ?? []) {
      const da = conto(x.da_conto)
      const a = conto(x.a_conto)
      out.push({
        kind: 'trasferimento', id: x.id, data: x.data, importo: Number(x.importo), nota: x.nota,
        titolo: da?.tipo === 'corrente' && a?.tipo === 'risparmio' ? 'Messo da parte sul risparmio'
          : `Da ${da?.nome ?? 'un altro conto'} a ${a?.nome ?? 'un altro conto'}`
      })
    }
    for (const x of r.data ?? []) {
      if (!Number(x.importo)) continue // saldo confermato senza differenze: niente da mostrare
      out.push({
        kind: 'rettifica', id: x.id, data: x.data, importo: Number(x.importo), nota: x.nota,
        titolo: 'Non registrato', conto: conto(x.conto_id)?.nome
      })
    }
    return out
  } catch {
    return []
  }
}

async function loadDati() {
  if (!household.value) return
  const hid = household.value.id
  errore.value = ''
  const [s, g, extra] = await Promise.all([
    leggiTutto('spese', hid), leggiTutto('guadagni', hid), leggiMovimentiConti(hid)
  ])
  const spese = s.map((x: any) => ({ ...x, kind: 'spesa', chi: x.chi_paga, importo: Number(x.importo) }))
  const guadagni = g.map((x: any) => ({ ...x, kind: 'guadagno', chi: x.chi_guadagna, pagatore_tipo: 'membro', importo: Number(x.importo) }))
  voci.value = [...spese, ...guadagni, ...extra].sort((a, b) => b.data.localeCompare(a.data))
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
  ambito: 'condivisa' as 'condivisa' | 'privata', perChi: '',
  contoId: '' // '' = day by day
})
const editError = ref('')
const salvando = ref(false)

const categorieEdit = computed(() =>
  categorie.value.filter(c => c.type === (sel.value?.kind === 'guadagno' ? 'guadagno' : 'spesa'))
)

// il conto si sceglie solo per i movimenti pagati (o ricevuti) da me; un conto chiuso resta se era già quello
const contiEdit = computed(() => [
  { id: '', nome: 'Day by day' },
  ...conti.value.filter(c => c.tipo === 'altro' || c.tipo === 'buoni').filter(c => !c.chiuso || c.id === contoIniziale(sel.value))
])
const puoScegliereConto = computed(() =>
  edit.pagatoreTipo === 'membro' && edit.chi === miaId.value && contiEdit.value.length > 1)
// un conto_id che punta al day by day vale come nessun conto
const contoIniziale = (v: any): string => (nomeConto(v?.conto_id) ? v.conto_id : '')

// conto_id da salvare: solo se cambia. Se il movimento passa a un'altra persona, torna sul suo day by day
function campoConto(): { conto_id?: string | null } {
  const chiCambia = edit.pagatoreTipo !== (sel.value.pagatore_tipo === 'comune' ? 'comune' : 'membro') || edit.chi !== (sel.value.chi || '')
  if (!puoScegliereConto.value) return chiCambia && sel.value.conto_id ? { conto_id: null } : {}
  return chiCambia || edit.contoId !== contoIniziale(sel.value) ? { conto_id: edit.contoId || null } : {}
}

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
  edit.contoId = contoIniziale(v)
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
  const amt = leggiImporto(edit.importo)
  if (isNaN(amt) || amt <= 0) { editError.value = 'Importo non valido'; return }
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
      ambito: edit.ambito, spesa_per: spesaPer, ...campoConto()
    }).eq('id', sel.value.id))
  } else {
    ;({ error } = await (supabase as any).from('guadagni').update({
      importo: amt, data: edit.data, categoria_id: edit.categoriaId, descrizione: edit.descrizione,
      chi_guadagna: edit.chi, ...campoConto()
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

import { useConti } from '~/composables/useConti'

</script>