<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">
    <div class="flex flex-col gap-3 px-3 pt-4">

      <AppHeader title="Andamento" indietro="/transazioni" :avatar="false" />

      <div v-if="loading" class="p-12 text-center font-label text-[11px] uppercase tracking-[0.18em] text-fg-muted">Caricamento…</div>
      <p v-else-if="!household" class="card p-5 text-[14px] text-fg-muted">Nessuna casa trovata.</p>

      <template v-else>
        <!-- periodo -->
        <div class="flex rounded-full bg-surface p-1" role="group" aria-label="Periodo">
          <button v-for="p in PERIODI" :key="p.k" type="button" :aria-pressed="periodo === p.k"
            class="h-11 flex-1 rounded-full text-[14px] font-medium"
            :class="periodo === p.k ? 'bg-primary text-primary-fg' : 'text-fg'" @click="periodo = p.k">{{ p.nome }}</button>
        </div>

        <!-- quale -->
        <div class="flex items-center justify-between">
          <button type="button" aria-label="Periodo precedente" class="h-11 w-11 flex items-center justify-center" @click="sposta(-1)">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
          </button>
          <span class="font-label text-[15px]">{{ periodoLabel }}</span>
          <button type="button" aria-label="Periodo successivo" class="h-11 w-11 flex items-center justify-center" @click="sposta(1)">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
          </button>
        </div>

        <!-- Io / Noi -->
        <div v-if="hasPartner" class="schede" role="group" aria-label="Vista">
          <button v-for="v in (['io', 'noi'] as const)" :key="v" type="button" :aria-pressed="vista === v"
            class="scheda" @click="vista = v">{{ v === 'io' ? 'Io' : 'Noi' }}</button>
        </div>

        <AndamentoPeriodo v-if="periodo !== 'mese'" :voci="vociPeriodo" :periodo="periodo" :da="inizioPeriodo(viewKey, periodo)"
          :vista="vista" :altro-nome="hasPartner ? altroNome : ''" :mio-id="miaId" />

        <template v-else>
        <!-- intervallo -->
        <div class="grid grid-cols-2 gap-2" role="group" aria-label="Intervallo">
          <button v-for="r in [6, 12]" :key="r" type="button" :aria-pressed="range === r"
            class="h-10 rounded-full text-[13px] font-medium"
            :class="range === r ? 'bg-primary text-primary-fg' : 'bg-surface text-fg border border-border'"
            @click="range = r">Ultimi {{ r }} mesi</button>
        </div>

        <!-- ================= IO ================= -->
        <template v-if="vista === 'io'">

          <!-- bilancio -->
          <section class="blocco-lime">
            <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Bilancio del mese</div>
            <div class="cifra text-[46px] mt-4 whitespace-nowrap">{{ eurSegno(bilancio) }}</div>
            <div class="mt-4 flex flex-col gap-2 text-[14px]">
              <div class="flex justify-between">
                <span class="text-fg-muted">Entrate{{ moduloFiscale ? ' (senza IVA)' : '' }}</span><span>{{ eur(meseCorrente.ent) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-fg-muted">Uscite pagate da te</span><span>−{{ eur(meseCorrente.usc) }}</span>
              </div>
              <div v-if="meseCorrente.fondi > 0" class="flex justify-between">
                <span class="text-fg-muted">Messo in fondi e polizze</span><span>{{ eur(meseCorrente.fondi) }}</span>
              </div>
            </div>
            <p class="mt-3 text-[13px] text-fg-muted">Uscite: anche quelle per {{ altroNome }}.<template v-if="meseCorrente.fondi > 0"> I versamenti nei fondi restano tuoi: non sono uscite.</template></p>
          </section>

          <!-- conti -->
          <section v-if="contiOk && contoCor" class="blocco-sage">
            <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Come sono cambiati i conti</div>

            <p v-if="!deltaConti" class="mt-3 text-[14px] text-fg-muted">Dati dal {{ formatData(contoCor.data_saldo) }}.</p>

            <template v-else>
              <div class="cifra text-[46px] mt-4 whitespace-nowrap">{{ eurSegno(deltaConti.totale) }}</div>
              <div class="mt-4 flex flex-col gap-2 text-[14px]">
                <div class="flex justify-between"><span class="text-fg-muted">Day by day</span><span>{{ eurSegno(deltaConti.cor) }}</span></div>
                <div v-if="contoRis" class="flex justify-between"><span class="text-fg-muted">Risparmio</span><span>{{ eurSegno(deltaConti.ris) }}</span></div>
                <div v-for="a in deltaConti.altri" :key="a.id" class="flex justify-between gap-3"><span class="text-fg-muted truncate">{{ a.nome }}</span><span class="whitespace-nowrap">{{ eurSegno(a.v) }}</span></div>
              </div>

              <div v-if="moduloFiscale" class="mt-4 pt-4 border-t border-border flex flex-col gap-2 text-[14px]">
                <div class="flex justify-between">
                  <span class="text-fg-muted">di cui da versare (tasse)</span><span>{{ eurSegno(-deltaConti.fondo) }}</span>
                </div>
                <div class="flex justify-between"><span>Variazione tua</span><span class="font-semibold">{{ eurSegno(deltaConti.tua) }}</span></div>
              </div>

              <p class="mt-4 text-[14px] flex items-center gap-2">
                <span v-if="deltaConti.tua < 0" class="h-2 w-2 rounded-full bg-danger shrink-0" />
                {{ deltaConti.tua < 0 ? 'In calo questo mese.' : 'In crescita o stabili.' }}
              </p>

              <div v-if="spiegazioni.length" class="mt-4 pt-4 border-t border-border flex flex-col gap-2 text-[14px]">
                <div v-for="s in spiegazioni" :key="s.label" class="flex justify-between">
                  <span class="text-fg-muted">{{ s.label }}</span><span>{{ s.valore }}</span>
                </div>
              </div>

              <p v-if="deltaConti.parziale" class="mt-3 text-[13px] text-fg-muted">Dal {{ formatData(contoCor.data_saldo) }}.</p>
            </template>
          </section>

          <!-- serie temporale -->
          <section class="card p-5">
            <h2 class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-4">Entrate e uscite</h2>
            <BarChartColumns titolo="Entrate e uscite per mese"
              :categorie="etichetteBrevi" :etichette-lunghe="etichetteLunghe" :serie="serieTempo" />
          </section>

          <!-- per categoria -->
          <section class="card p-5">
            <h2 class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-4">Dove vanno i soldi pagati da te · {{ meseLabel }}</h2>
            <BarChartRows :serie="serieCat" :righe="righeCat" />
          </section>
        </template>

        <!-- ================= NOI ================= -->
        <template v-else>
          <div class="grid grid-cols-3 gap-2">
            <div class="card px-4 py-4 min-w-0" :class="quote.length ? '' : 'col-span-3'">
              <div class="font-label text-[11px] uppercase tracking-[0.04em] text-fg-muted">Condivisa</div>
              <div class="font-display text-[20px] leading-none mt-3 whitespace-nowrap">{{ eur(meseCorrente.cond) }}</div>
            </div>
            <div v-for="q in quote" :key="q.id" class="card px-4 py-4 min-w-0">
              <div class="font-label text-[11px] uppercase tracking-[0.04em] text-fg-muted flex items-center gap-1.5"><SegnoPersona :id="q.id" :size="16" /><span class="truncate">Quota {{ q.nome }}</span></div>
              <div class="font-display text-[20px] leading-none mt-3 whitespace-nowrap">{{ eur(q.valore) }}</div>
            </div>
          </div>

          <section v-if="confrontoNoi" class="card p-5">
            <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Rispetto al solito</div>
            <div class="mt-4 flex flex-col gap-2 text-[14px]">
              <div class="flex justify-between">
                <span class="text-fg-muted">{{ confrontoNoi.aOggi ? 'Questo mese, finora' : 'Questo mese' }}</span>
                <span>{{ eur(confrontoNoi.questo) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-fg-muted">
                  {{ confrontoNoi.aOggi ? 'Alla stessa data, in media' : 'Media dei mesi precedenti' }}
                  ({{ confrontoNoi.n }} {{ confrontoNoi.n === 1 ? 'mese' : 'mesi' }})
                </span>
                <span>{{ eur(confrontoNoi.media) }}</span>
              </div>
            </div>
            <p v-if="confrontoNoi.diff !== null" class="mt-4 text-[14px]">
              {{ Math.abs(confrontoNoi.diff) < 3 ? 'In linea con il solito.'
                : confrontoNoi.diff > 0 ? `Il ${Math.round(confrontoNoi.diff)}% in più del solito.`
                : `Il ${Math.round(-confrontoNoi.diff)}% in meno del solito.` }}
            </p>
          </section>

          <section class="card p-5">
            <h2 class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-4">Spesa condivisa</h2>
            <BarChartColumns titolo="Spesa condivisa per mese"
              :categorie="etichetteBrevi" :etichette-lunghe="etichetteLunghe" :serie="serieTempo" />
          </section>

          <section class="card p-5">
            <h2 class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-4">Dove vanno le spese condivise · {{ meseLabel }}</h2>
            <BarChartRows :serie="serieCat" :righe="righeCat" />
          </section>
        </template>
        </template>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient() as any
const { household, members, loadHousehold } = useHousehold()
const { percentualeAllaData } = useSaldo()
const { caricaConti } = useConti()
const { leggiImpostazioni } = useRisparmio()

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
const PERIODI = [{ k: 'mese', nome: 'Mese' }, { k: 'trimestre', nome: 'Trimestre' }, { k: 'anno', nome: 'Anno' }] as const
const route = useRoute()
const router = useRouter()
const daQuery = (v: unknown): 'mese' | Periodo => (v === 'trimestre' || v === 'anno' ? v : 'mese')
const periodo = ref<'mese' | Periodo>(daQuery(route.query.periodo))
if (route.query.vista === 'noi') vista.value = 'noi'
const miaId = ref('')
const spese = ref<any[]>([])
const guadagni = ref<any[]>([])
const catEntrate = ref<any[]>([])
const percentuali = ref<any[]>([])
const regolamenti = ref<any[]>([])
const trasferimenti = ref<any[]>([])
const rettifiche = ref<any[]>([])
const contoCor = ref<any>(null)
const contoRis = ref<any>(null)
const contiAltri = ref<any[]>([])
const idBuoni = ref('')
const contiOk = ref(false)
const pct = ref(0)

const hasPartner = computed(() => members.value.length > 1)
const altroNome = computed(() => members.value.find((m: any) => m.user_id !== miaId.value)?.display_name || 'il partner')

const now = new Date()
const nowKey = now.getFullYear() * 12 + now.getMonth()
// data locale di oggi, per non contare quello che ha una data futura
const oggiIso = now.toLocaleDateString('sv-SE')
const viewMonth = ref(now.getMonth())
const viewYear = ref(now.getFullYear())
// ?mese=2026-12 da Movimenti
const qMese = route.query.mese
const mq = typeof qMese === 'string' ? /^(\d{4})-(\d{2})$/.exec(qMese) : null
if (mq) { viewYear.value = Number(mq[1]); viewMonth.value = Number(mq[2]) - 1 }
const meseLabel = computed(() => `${MESI[viewMonth.value] ?? ''} ${viewYear.value}`)
const periodoLabel = computed(() => {
  if (periodo.value === 'mese') return meseLabel.value
  if (periodo.value === 'anno') return String(viewYear.value)
  const da = inizioPeriodo(viewYear.value * 12 + viewMonth.value, 'trimestre')
  return `${mesiCorti(da)} ${annoDi(da)}`
})
function sposta(verso: 1 | -1) {
  const k = viewYear.value * 12 + viewMonth.value + verso * (periodo.value === 'mese' ? 1 : mesiDi(periodo.value))
  viewYear.value = Math.floor(k / 12)
  viewMonth.value = k % 12
}
// tornando dalla pagina di una categoria si ritrova lo stesso periodo
watch([periodo, vista, viewYear, viewMonth], () => {
  router.replace({ query: { mese: `${viewYear.value}-${pad(viewMonth.value + 1)}`, periodo: periodo.value, vista: vista.value } })
})

const pad = (n: number) => String(n).padStart(2, '0')
const iso = (k: number) => `${Math.floor(k / 12)}-${pad((k % 12) + 1)}-01`
const eur = (n: number) => '€' + n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const eurSegno = (n: number) => (Math.abs(n) < 0.005 ? '' : n > 0 ? '+' : '−') + eur(Math.abs(n))
const formatData = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })

// Supabase restituisce al massimo 1000 righe per richiesta: si legge a blocchi
async function leggiTutto(tabella: string, colonne: string, hid: string): Promise<{ righe: any[]; errore: boolean }> {
  const righe: any[] = []
  for (let da = 0; ; da += 1000) {
    const { data: blocco, error } = await supabase.from(tabella).select(colonne)
      .eq('household_id', hid)
      .order('data', { ascending: false }).order('id')
      .range(da, da + 999)
    if (error) return { righe: [], errore: true }
    if (!blocco) break
    righe.push(...blocco)
    if (blocco.length < 1000) break
  }
  return { righe, errore: false }
}

onMounted(async () => {
  const { data: { session } } = await supabase.auth.getSession()
  miaId.value = session?.user.id ?? ''
  await loadHousehold()
  if (household.value) {
    const hid = household.value.id

    let guad = await leggiTutto('guadagni', 'id, importo, iva, data, chi_guadagna, categoria_id, conto_id', hid)
    if (guad.errore) guad = await leggiTutto('guadagni', 'id, importo, iva, data, chi_guadagna, categoria_id', hid) // colonna conto_id assente
    if (guad.errore) guad = await leggiTutto('guadagni', 'id, importo, data, chi_guadagna, categoria_id', hid) // colonna iva assente
    const [s, p, reg] = await Promise.all([
      leggiTutto('spese', '*, categories(*)', hid),
      supabase.from('divisione_percentuali')
        .select('user_id, categoria_id, percentuale, decorrenza').eq('household_id', hid),
      supabase.from('regolamenti').select('id, da_user, a_user, importo, data').eq('household_id', hid)
    ])
    spese.value = s.righe
    const { data: cg } = await supabase.from('categories').select('*').eq('household_id', hid).eq('type', 'guadagno')
    catEntrate.value = cg ?? []
    guadagni.value = guad.righe
    percentuali.value = p.data ?? []
    regolamenti.value = reg.data ?? []

    // percentuale a mano, oppure calcolata dal profilo fiscale
    const impR = await leggiImpostazioni(hid, miaId.value)
    pct.value = impR.impostePct
    senzaPiva.value = impR.profilo?.regime === 'nessuna'

    // conti (se le tabelle non ci sono, il Report funziona lo stesso senza quella scheda)
    try {
      const lista = await caricaConti(hid, miaId.value)
      contoCor.value = lista.find(c => c.tipo === 'corrente') ?? null
      contoRis.value = lista.find(c => c.tipo === 'risparmio') ?? null
      contiAltri.value = lista.filter(c => c.tipo === 'altro')
      idBuoni.value = lista.find(c => c.tipo === 'buoni')?.id ?? ''
      const ids = [contoCor.value?.id, contoRis.value?.id, ...contiAltri.value.map(c => c.id)].filter(Boolean) as string[]
      if (ids.length) {
        const [t, r] = await Promise.all([
          supabase.from('trasferimenti').select('id, da_conto, a_conto, importo, data')
            .or(ids.map(i => `da_conto.eq.${i},a_conto.eq.${i}`).join(',')),
          supabase.from('rettifiche').select('id, conto_id, importo, data').in('conto_id', ids)
        ])
        trasferimenti.value = t.data ?? []
        rettifiche.value = r.data ?? []
      }
      contiOk.value = true
    } catch {
      contiOk.value = false
    }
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

// trimestre e anno: la mia parte, non quello che ho pagato (vedi utils/confronti.ts)
const vociPeriodo = computed(() => vociDi(spese.value, vista.value, miaId.value, s => percDi(miaId.value, s)))

const pagataDaMe = (s: any) => s.pagatore_tipo === 'membro' && s.chi_paga === miaId.value
const eTasse = (s: any) => ruoloCategoria(s.categories) === 'tasse'
// versamenti in fondi e polizze: risparmio, non spesa
const eFondo = (s: any) => ruoloCategoria(s.categories) === 'risparmio'
// entrate che contano per le tasse (non rimborsi e regali, se le categorie lo dicono)
const idsLavoro = computed(() => new Set(entrateDaLavoro(guadagni.value, catEntrate.value).map((g: any) => g.id)))

// ---------- totali per mese ----------
type Mese = { ent: number; usc: number; cond: number; iva: number; imponibile: number; tasse: number; fondi: number }
const perMese = computed(() => {
  const m = new Map<number, Mese>()
  const get = (k: number): Mese => {
    let a = m.get(k)
    if (!a) { a = { ent: 0, usc: 0, cond: 0, iva: 0, imponibile: 0, tasse: 0, fondi: 0 }; m.set(k, a) }
    return a
  }
  for (const s of spese.value) {
    const a = get(chiave(s.data))
    if (pagataDaMe(s)) {
      if (eFondo(s)) a.fondi += Number(s.importo)
      else a.usc += Number(s.importo)
      if (eTasse(s) && s.data <= oggiIso) a.tasse += Number(s.importo)
    }
    if (s.ambito === 'condivisa') a.cond += Number(s.importo)
  }
  for (const g of guadagni.value) {
    if (g.chi_guadagna !== miaId.value) continue
    const a = get(chiave(g.data))
    const iva = Number(g.iva) || 0
    // il fondo tasse segue i conti: conta quello che è già arrivato
    if (g.data <= oggiIso) a.iva += iva
    if (g.data <= oggiIso && idsLavoro.value.has(g.id)) a.imponibile += Number(g.importo) - iva
    a.ent += Number(g.importo) - iva // entrate al netto dell'IVA
  }
  return m
})
const mese = (k: number): Mese => perMese.value.get(k) ?? { ent: 0, usc: 0, cond: 0, iva: 0, imponibile: 0, tasse: 0, fondi: 0 }
const meseCorrente = computed(() => mese(viewKey.value))
const bilancio = computed(() => meseCorrente.value.ent - meseCorrente.value.usc)

const senzaPiva = ref(false)
const moduloFiscale = computed(() => !senzaPiva.value && (pct.value > 0 || guadagni.value.some((g: any) => Number(g.iva) > 0)))
// variazione del fondo tasse nel mese: IVA + imposte accantonate − tasse pagate
const fondoMese = computed(() => {
  const a = meseCorrente.value
  return a.iva + (pct.value / 100) * a.imponibile - a.tasse
})

// ---------- variazione dei conti ----------
// movimenti DOPO la data del saldo (il saldo vale a fine giornata), nel mese scelto
function deltaConto(c: any, key: number): number | null {
  const da = iso(key)
  const a = iso(key + 1)
  if (c.data_saldo >= a) return null // il conto non esisteva ancora
  // le date future non hanno ancora toccato il conto
  const dopo = (d: string) => d > c.data_saldo && d >= da && d < a && d <= oggiIso
  let v = 0
  // senza conto_id il movimento è del day by day
  const suo = (r: any) => r.conto_id === c.id || (c.tipo === 'corrente' && !r.conto_id)
  for (const g of guadagni.value) if (g.chi_guadagna === miaId.value && suo(g) && dopo(g.data)) v += Number(g.importo)
  for (const s of spese.value) if (pagataDaMe(s) && suo(s) && dopo(s.data)) v -= Number(s.importo)
  if (c.tipo === 'corrente') {
    for (const r of regolamenti.value) {
      if (!dopo(r.data)) continue
      if (r.a_user === miaId.value) v += Number(r.importo)
      else if (r.da_user === miaId.value) v -= Number(r.importo)
    }
  }
  for (const t of trasferimenti.value) {
    if (!dopo(t.data)) continue
    if (t.a_conto === c.id) v += Number(t.importo)
    else if (t.da_conto === c.id) v -= Number(t.importo)
  }
  // le rettifiche contano sempre (sono correzioni fatte dopo la creazione del conto)
  for (const r of rettifiche.value) {
    if (r.conto_id === c.id && r.data >= da && r.data < a) v += Number(r.importo)
  }
  return v
}

const deltaConti = computed(() => {
  if (!contoCor.value) return null
  const cor = deltaConto(contoCor.value, viewKey.value)
  if (cor === null) return null
  const ris = contoRis.value ? (deltaConto(contoRis.value, viewKey.value) ?? 0) : 0
  const altri = contiAltri.value.map(c => ({ id: c.id, nome: c.nome, v: deltaConto(c, viewKey.value) ?? 0 }))
  const totale = cor + ris + altri.reduce((a, c) => a + c.v, 0)
  const fondo = moduloFiscale.value ? fondoMese.value : 0
  return {
    cor, ris, altri, totale, fondo,
    tua: totale - fondo,
    parziale: contoCor.value.data_saldo >= iso(viewKey.value)
  }
})

// le voci che spiegano perché la variazione non coincide con il bilancio
const spiegazioni = computed(() => {
  const righe: { label: string; valore: string }[] = []
  const da = iso(viewKey.value)
  const a = iso(viewKey.value + 1)
  let reg = 0
  for (const r of regolamenti.value) {
    if (r.data < da || r.data >= a || r.data > oggiIso) continue
    if (r.a_user === miaId.value) reg += Number(r.importo)
    else if (r.da_user === miaId.value) reg -= Number(r.importo)
  }
  if (Math.abs(reg) > 0.004) righe.push({ label: `${reg > 0 ? 'Rientri da' : 'Pagato a'} ${altroNome.value}`, valore: eurSegno(reg) })

  if (contoRis.value) {
    let verso = 0
    for (const t of trasferimenti.value) {
      if (t.data < da || t.data >= a || t.data > oggiIso) continue
      if (t.a_conto === contoRis.value.id) verso += Number(t.importo)
      else if (t.da_conto === contoRis.value.id) verso -= Number(t.importo)
    }
    if (Math.abs(verso) > 0.004) righe.push({ label: verso > 0 ? 'Messo da parte' : 'Prelevato dal risparmio', valore: eur(Math.abs(verso)) })
  }

  // i buoni pasto stanno nel bilancio ma non in questi conti
  if (idBuoni.value) {
    let buoni = 0
    const mio = (r: any) => r.conto_id === idBuoni.value && r.data >= da && r.data < a
    for (const g of guadagni.value) if (g.chi_guadagna === miaId.value && mio(g)) buoni += Number(g.importo)
    for (const s of spese.value) if (pagataDaMe(s) && mio(s)) buoni -= Number(s.importo)
    if (Math.abs(buoni) > 0.004) righe.push({ label: 'Buoni pasto, a parte', valore: eurSegno(buoni) })
  }

  // nel bilancio del mese ci sono già, nei conti entrano dal loro giorno
  let future = 0
  const futura = (r: any) => r.data > oggiIso && r.data >= da && r.data < a && (!idBuoni.value || r.conto_id !== idBuoni.value)
  for (const g of guadagni.value) if (g.chi_guadagna === miaId.value && futura(g)) future += Number(g.importo) - (Number(g.iva) || 0)
  for (const s of spese.value) if (pagataDaMe(s) && !eFondo(s) && futura(s)) future -= Number(s.importo)
  if (Math.abs(future) > 0.004) righe.push({ label: 'Con data futura', valore: eurSegno(future) })

  let nonReg = 0
  for (const r of rettifiche.value) if (r.data >= da && r.data < a) nonReg += Number(r.importo)
  if (Math.abs(nonReg) > 0.004) righe.push({ label: 'Non registrato', valore: eurSegno(nonReg) })

  if (moduloFiscale.value && meseCorrente.value.iva > 0) {
    righe.push({ label: 'IVA incassata (non è tua)', valore: eurSegno(meseCorrente.value.iva) })
  }
  return righe
})

// ---------- Noi ----------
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

// spesa condivisa rispetto al solito: per il mese in corso, alla stessa data
const confrontoNoi = computed(() => {
  const condivise = spese.value.filter((s: any) => s.ambito === 'condivisa')
  if (!spese.value.length) return null
  let primoKey = Infinity
  for (const s of spese.value) primoKey = Math.min(primoKey, chiave(s.data))
  const n = viewKey.value - Math.max(primoKey, viewKey.value - 6)
  if (n < 1) return null
  const aOggi = viewKey.value === nowKey
  const limite = aOggi ? now.getDate() : 31
  let somma = 0
  let questo = 0
  for (const s of condivise) {
    const k = chiave(s.data)
    const giorno = Number(s.data.slice(8, 10))
    if (k === viewKey.value) { if (giorno <= limite) questo += Number(s.importo) }
    else if (k >= viewKey.value - n && k < viewKey.value && giorno <= limite) somma += Number(s.importo)
  }
  const media = somma / n
  return { n, media, questo, aOggi, diff: media > 0 ? ((questo - media) / media) * 100 : null as number | null }
})

// ---------- grafici ----------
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
    if (io && !pagataDaMe(s)) continue
    if (eFondo(s)) continue
    if (!io && s.ambito !== 'condivisa') continue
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
    const idx = io && s.ambito !== 'condivisa' ? 1 : 0
    r.valori[idx] = (r.valori[idx] ?? 0) + Number(s.importo)
  }
  const tot = (r: RigaCat) => r.valori.reduce((a, b) => a + b, 0)
  const tutte = [...map.values()].filter(r => tot(r) > 0).sort((a, b) => tot(b) - tot(a))
  const top = tutte.slice(0, 8)
  const resto = tutte.slice(8)
  if (resto.length) {
    const altre: RigaCat = { id: 'altre', nome: 'Altre', icona: '…', valori: io ? [0, 0] : [0] }
    for (const r of resto) r.valori.forEach((v, j) => { altre.valori[j] = (altre.valori[j] ?? 0) + v })
    top.push(altre)
  }
  return top
})

import { useConti } from '~/composables/useConti'
</script>