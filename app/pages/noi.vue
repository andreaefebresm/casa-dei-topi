<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">
    <div v-if="!pronto" class="flex items-center justify-center p-12">
      <div class="font-label text-[11px] uppercase tracking-[0.18em] text-fg-muted">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-3 px-3 pt-4">
      <AppHeader title="Noi" />

      <section v-if="members.length !== 2" class="blocco-lilac flex flex-col gap-4">
        <p class="text-[15px]">Noi si attiva quando entra il partner.</p>
        <NuxtLink to="/impostazioni" class="btn bg-on-acc text-white h-14">Invita</NuxtLink>
      </section>

      <template v-else>
        <!-- equilibrio -->
        <section class="blocco-lilac">
          <div class="font-label text-[12px] uppercase tracking-[0.06em]">Equilibrio</div>
          <h2 class="titolo text-[46px] mt-5">{{ titoloEquilibrio }}</h2>
          <p class="mt-3 text-[15px]">
            <template v-if="Math.abs(mio) > 0.01">
              {{ mio > 0 ? `${altroNome} è indietro di` : 'Sei indietro di' }} {{ eur2(Math.abs(mio)) }}
            </template>
            <template v-else>Nessuno è indietro</template>
            <span class="text-fg-muted"> · {{ pareggio ? `dal ${formatData(pareggio)}` : 'da sempre' }}</span>
          </p>
          <div class="flex gap-2 mt-5">
            <button type="button" class="btn bg-white/60 text-on-acc flex-1" @click="mostraPerche = !mostraPerche">
              {{ mostraPerche ? 'Nascondi' : 'Perché' }}
            </button>
            <button v-if="pareggiOk && Math.abs(mio) > 0.01" type="button" class="btn bg-on-acc text-white flex-1" @click="apri('pari')">Siamo pari</button>
          </div>
        </section>

        <!-- perché -->
        <section v-if="mostraPerche" class="card px-5 pt-5 pb-2">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">
            Cosa l'ha spostato{{ pareggio ? ` dal ${formatData(pareggio)}` : '' }}
          </div>
          <p v-if="voci.length === 0" class="py-6 text-[14px] text-fg-muted">Niente da allora.</p>
          <div v-for="v in vociMostrate" :key="v.k" class="flex items-center gap-3 py-3.5 border-b border-border last:border-b-0">
            <div class="flex-1 min-w-0">
              <div class="truncate">{{ v.titolo }}</div>
              <div class="text-[13px] text-fg-muted truncate">{{ formatData(v.data) }} · {{ v.sotto }}</div>
            </div>
            <span class="text-[15px] whitespace-nowrap shrink-0">{{ v.effetto > 0 ? '+' : '−' }}{{ eur2(Math.abs(v.effetto)) }}</span>
          </div>
          <button v-if="voci.length > vociMostrate.length" type="button" class="w-full py-3 text-[14px] underline underline-offset-4"
            @click="tutteLeVoci = true">Mostra tutte ({{ voci.length }})</button>
          <p class="text-[12px] text-fg-muted pb-3 pt-1">+ = a tuo favore</p>
        </section>

        <!-- condivise del mese -->
        <section class="card p-5">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Condivise di {{ nomeMese }}</div>
          <div class="flex items-baseline justify-between gap-3 mt-4">
            <div class="cifra text-[40px]">{{ eur0(condMese) }}</div>
            <div v-if="condMedia !== null" class="text-[14px] text-fg-muted text-right">
              di solito {{ eur0(condMedia) }} a quest'ora del mese
            </div>
          </div>
        </section>

        <!-- obiettivi di coppia -->
        <NuxtLink v-for="o in obiettiviCoppia" :key="o.id" to="/risparmio" class="blocco-sand flex flex-col">
          <div class="flex items-center justify-between">
            <div class="font-label text-[12px] uppercase tracking-[0.06em]">Obiettivo comune</div>
            <span class="freccia">Risparmio</span>
          </div>
          <h3 class="titolo text-[32px] mt-4">{{ o.nome }}</h3>
          <div class="flex justify-between text-[14px] mt-2"><span>{{ Math.round(o.pct * 100) }}% di {{ eur0(o.target) }}</span></div>
          <div class="h-2 rounded-full bg-on-acc/15 overflow-hidden mt-2">
            <div class="h-full rounded-full bg-on-acc" :style="{ width: `${Math.min(100, o.pct * 100)}%` }" />
          </div>
        </NuxtLink>

        <!-- conto comune -->
        <section v-if="household?.has_conto_comune" class="card p-5 flex items-baseline justify-between gap-3">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Dal conto comune, {{ nomeMese }}</div>
          <div class="cifra text-[28px]">{{ eur0(comuneMese) }}</div>
        </section>

        <!-- scelte di coppia -->
        <section class="card p-5 flex flex-col gap-5">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Le vostre scelte</div>

          <button type="button" class="flex items-center justify-between gap-3 text-left" @click="apri('divisione')">
            <span>Divisione delle condivise</span>
            <span class="text-fg-muted whitespace-nowrap">{{ fmtPct(percMia) }} / {{ fmtPct(100 - percMia) }} ›</span>
          </button>

          <div>
            <div class="mb-2">Spese private dell'altro</div>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" :aria-pressed="household?.visibilita_spese_private === 'visibile'"
                :class="household?.visibilita_spese_private === 'visibile' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
                class="rounded-full py-3 text-[14px] font-medium" @click="salvaHousehold({ visibilita_spese_private: 'visibile' })">Visibili</button>
              <button type="button" :aria-pressed="household?.visibilita_spese_private === 'nascosta'"
                :class="household?.visibilita_spese_private === 'nascosta' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
                class="rounded-full py-3 text-[14px] font-medium" @click="salvaHousehold({ visibilita_spese_private: 'nascosta' })">Nascoste</button>
            </div>
          </div>

          <div>
            <div class="mb-2">Conto in comune</div>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" :aria-pressed="!!household?.has_conto_comune"
                :class="household?.has_conto_comune ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
                class="rounded-full py-3 text-[14px] font-medium" @click="salvaHousehold({ has_conto_comune: true })">Sì</button>
              <button type="button" :aria-pressed="!household?.has_conto_comune"
                :class="!household?.has_conto_comune ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
                class="rounded-full py-3 text-[14px] font-medium" @click="salvaHousehold({ has_conto_comune: false })">No</button>
            </div>
          </div>
          <p class="text-[13px] text-fg-muted -mt-2">Valgono per tutti e due.</p>
          <p v-if="errore" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errore }}</p>
        </section>

        <!-- pagamenti -->
        <button type="button" class="card p-5 flex items-center justify-between" @click="apri('pagamento')">
          <span>Pagamenti tra voi</span>
          <span class="text-fg-muted">{{ regolamenti.length || '' }} ›</span>
        </button>
      </template>
    </div>

    <!-- siamo pari -->
    <BottomSheet :open="sheet === 'pari'" title="Siamo pari" @close="chiudi">
      <p class="text-[15px]">L'equilibrio riparte da zero da oggi. {{ altroNome }} lo vedrà.</p>
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-5" @click="siamoPari">{{ salvando ? 'Salvo…' : 'Conferma' }}</button>
    </BottomSheet>

    <!-- divisione -->
    <BottomSheet :open="sheet === 'divisione'" title="Divisione" @close="chiudi">
      <div class="grid grid-cols-3 gap-2 mb-4">
        <button v-for="p in [50, 60, 40]" :key="p" type="button" class="rounded-full py-3 text-[14px] font-medium"
          :class="fImporto === String(p) ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'" @click="fImporto = String(p)">
          {{ p }} / {{ 100 - p }}
        </button>
      </div>
      <label for="noi-perc" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">La tua quota (%)</label>
      <input id="noi-perc" v-model="fImporto" type="text" inputmode="decimal" placeholder="50" class="field" />
      <p class="mt-2 text-[13px] text-fg-muted">Da oggi in poi. {{ altroNome }}: {{ fmtPct(100 - (leggiImporto(fImporto) || 0)) }}%</p>
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-4" @click="salvaDivisione">{{ salvando ? 'Salvo…' : 'Salva' }}</button>
    </BottomSheet>

    <!-- pagamenti -->
    <BottomSheet :open="sheet === 'pagamento'" title="Pagamenti tra voi" @close="chiudi">
      <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-2">Chi ha pagato</div>
      <div class="grid grid-cols-2 gap-2">
        <button v-for="m in members" :key="m.user_id" type="button"
          :class="daUser === m.user_id ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
          class="rounded-full py-3 text-[14px] truncate px-3" @click="daUser = m.user_id">{{ m.user_id === mioId ? 'Io' : m.display_name }}</button>
      </div>
      <label for="noi-imp" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mt-4 mb-2">Importo (€)</label>
      <input id="noi-imp" v-model="fImporto" type="text" inputmode="decimal" placeholder="0,00" class="field" />
      <label for="noi-data" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mt-4 mb-2">Data</label>
      <input id="noi-data" v-model="fData" type="date" class="field" />
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-4" @click="registra">{{ salvando ? 'Salvo…' : 'Registra pagamento' }}</button>

      <div v-if="regolamenti.length" class="mt-6">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Storico</div>
        <div v-for="r in regolamenti" :key="r.id" class="flex items-center gap-3 py-3 border-b border-border last:border-b-0">
          <div class="flex-1 min-w-0">
            <div class="truncate">{{ nome(r.da_user) }} → {{ nome(r.a_user) }}</div>
            <div class="text-[13px] text-fg-muted">{{ formatData(r.data) }}</div>
          </div>
          <span class="whitespace-nowrap">{{ eur2(Number(r.importo)) }}</span>
          <button type="button" class="h-9 w-9 rounded-full bg-surface-muted flex items-center justify-center shrink-0"
            aria-label="Elimina pagamento" @click="eliminaPagamento(r.id)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>
      </div>
    </BottomSheet>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient() as any
const { household, members, loadHousehold } = useHousehold()
const { calcola, leggiSpese, effetto } = useSaldo()
const { ultimoPareggio } = useRisparmio()
const { getPercentualeEffettiva, salvaPercentuale } = useDivisione()

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']
const pad = (n: number) => String(n).padStart(2, '0')
const oggiStr = () => new Date().toLocaleDateString('sv-SE')
const eur0 = (n: number) => `${n < 0 ? '−' : ''}€${Math.round(Math.abs(n)).toLocaleString('it-IT')}`
const eur2 = (n: number) => `€${formattaImporto(n)}`
const fmtPct = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',')
const formatData = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })

const pronto = ref(false)
const errore = ref('')
const mioId = ref('')
const pareggio = ref<string | null>(null)
const pareggiOk = ref(false)
const totali = ref<Record<string, number> | null>(null)
const voci = ref<any[]>([])
const tutteLeVoci = ref(false)
const mostraPerche = ref(false)
const regolamenti = ref<any[]>([])
const condMese = ref(0)
const condMedia = ref<number | null>(null)
const comuneMese = ref(0)
const obiettiviCoppia = ref<any[]>([])
const percMia = ref(50)

const adesso = new Date()
const nomeMese = MESI[adesso.getMonth()]!
const altro = computed(() => members.value.find((m: any) => m.user_id !== mioId.value))
const altroNome = computed(() => altro.value?.display_name || 'il partner')
const nome = (id: string) => (id === mioId.value ? 'Tu' : members.value.find((m: any) => m.user_id === id)?.display_name || '—')
const mio = computed(() => totali.value?.[mioId.value] ?? 0)
const titoloEquilibrio = computed(() =>
  mio.value > 0.01 ? `Tocca a ${altroNome.value}` : mio.value < -0.01 ? 'Tocca a te' : 'Siete in pari')
const vociMostrate = computed(() => (tutteLeVoci.value ? voci.value : voci.value.slice(0, 8)))

async function carica() {
  const hid = household.value.id
  const p = await ultimoPareggio(hid)
  pareggio.value = p.data
  pareggiOk.value = p.disponibile

  const [spese, perc, reg, cats] = await Promise.all([
    leggiSpese(hid, pareggio.value),
    supabase.from('divisione_percentuali').select('user_id, categoria_id, percentuale, decorrenza').eq('household_id', hid),
    supabase.from('regolamenti').select('*').eq('household_id', hid).order('data', { ascending: false }),
    supabase.from('categories').select('id, name').eq('household_id', hid)
  ])
  regolamenti.value = reg.data || []
  totali.value = await calcola(spese, members.value, hid, pareggio.value)

  // le voci che hanno spostato l'equilibrio, più recenti prima
  const nomeCat = (id: string) => (cats.data || []).find((c: any) => c.id === id)?.name || ''
  const percentuali = perc.data || []
  const l: any[] = []
  for (const s of spese) {
    const e = effetto(s, mioId.value, percentuali)
    if (Math.abs(e) < 0.005) continue
    l.push({
      k: `s${s.id}`, data: s.data, effetto: e,
      titolo: s.descrizione || nomeCat(s.categoria_id) || 'Spesa',
      sotto: `${eur2(Number(s.importo))} · ${s.chi_paga === mioId.value ? 'da te' : `da ${altroNome.value}`} · ${s.ambito === 'condivisa' ? 'condivisa' : `per ${s.spesa_per === mioId.value ? 'te' : altroNome.value}`}`
    })
  }
  for (const r of regolamenti.value) {
    if (pareggio.value && r.data <= pareggio.value) continue
    l.push({
      k: `r${r.id}`, data: r.data, effetto: (r.da_user === mioId.value ? 1 : -1) * Number(r.importo),
      titolo: 'Pagamento', sotto: `${nome(r.da_user)} → ${nome(r.a_user)}`
    })
  }
  voci.value = l.sort((a, b) => b.data.localeCompare(a.data))

  // condivise del mese rispetto agli ultimi 3 mesi, alla stessa data
  const cur = adesso.getFullYear() * 12 + adesso.getMonth()
  const inizio = (k: number) => `${Math.floor(k / 12)}-${pad((k % 12) + 1)}-01`
  const { data: cond } = await supabase.from('spese').select('importo, data, pagatore_tipo')
    .eq('household_id', hid).eq('ambito', 'condivisa').gte('data', inizio(cur - 3))
  const giorno = adesso.getDate()
  const chiave = (d: string) => Number(d.slice(0, 4)) * 12 + Number(d.slice(5, 7)) - 1
  let questo = 0, prima = 0, comune = 0
  const mesiConDati = new Set<number>()
  for (const s of cond || []) {
    const k = chiave(s.data)
    if (k === cur) {
      questo += Number(s.importo)
      if (s.pagatore_tipo === 'comune') comune += Number(s.importo)
    } else {
      mesiConDati.add(k)
      if (Number(s.data.slice(8, 10)) <= giorno) prima += Number(s.importo)
    }
  }
  condMese.value = questo
  comuneMese.value = comune
  condMedia.value = mesiConDati.size ? prima / mesiConDati.size : null

  // obiettivi di coppia (se la tabella esiste)
  const ob = await supabase.from('obiettivi').select('id, nome, target').eq('household_id', hid).is('user_id', null)
  if (!ob.error && ob.data?.length) {
    const { data: q } = await supabase.from('obiettivi_quote').select('obiettivo_id, importo').in('obiettivo_id', ob.data.map((o: any) => o.id))
    obiettiviCoppia.value = ob.data.map((o: any) => {
      const tot = (q || []).filter((x: any) => x.obiettivo_id === o.id).reduce((a: number, x: any) => a + Number(x.importo), 0)
      return { ...o, target: Number(o.target), pct: Number(o.target) > 0 ? tot / Number(o.target) : 0 }
    })
  } else obiettiviCoppia.value = []

  percMia.value = (await getPercentualeEffettiva(hid, mioId.value, null)) ?? 50
}

onMounted(async () => {
  await loadHousehold()
  const { data: { session } } = await supabase.auth.getSession()
  mioId.value = session?.user?.id || ''
  if (household.value && members.value.length === 2) await carica()
  pronto.value = true
})

// ---------- finestre ----------
type Sheet = null | 'pari' | 'divisione' | 'pagamento'
const sheet = ref<Sheet>(null)
const salvando = ref(false)
const errSheet = ref('')
const fImporto = ref('')
const fData = ref(oggiStr())
const daUser = ref('')

function apri(s: Exclude<Sheet, null>) {
  errSheet.value = ''
  fImporto.value = ''
  fData.value = oggiStr()
  if (s === 'divisione') fImporto.value = fmtPct(percMia.value)
  if (s === 'pagamento') {
    // propone chi è indietro e quanto serve per pareggiare
    daUser.value = mio.value < -0.01 ? mioId.value : (altro.value?.user_id || mioId.value)
    if (Math.abs(mio.value) > 0.01) fImporto.value = formattaImporto(Math.abs(mio.value))
  }
  sheet.value = s
}
function chiudi() { sheet.value = null }

async function siamoPari() {
  salvando.value = true
  const { error } = await supabase.from('pareggi').insert({ household_id: household.value.id, data: oggiStr() })
  salvando.value = false
  if (error) { errSheet.value = error.message; return }
  chiudi()
  await carica()
}

async function salvaDivisione() {
  errSheet.value = ''
  const v = leggiImporto(fImporto.value)
  if (isNaN(v) || v < 0 || v > 100) { errSheet.value = 'Scrivi un numero tra 0 e 100'; return }
  if (!altro.value) return
  salvando.value = true
  try {
    // due righe con la stessa data: la tua quota e quella dell'altro
    await salvaPercentuale(household.value.id, mioId.value, v, null, oggiStr())
    await salvaPercentuale(household.value.id, altro.value.user_id, Math.round((100 - v) * 10) / 10, null, oggiStr())
  } catch (e: any) {
    errSheet.value = e.message
    salvando.value = false
    return
  }
  salvando.value = false
  chiudi()
  await carica()
}

async function salvaHousehold(campi: Record<string, any>) {
  errore.value = ''
  const { error } = await supabase.from('households').update(campi).eq('id', household.value?.id)
  if (error) errore.value = error.message
  else await loadHousehold()
}

async function registra() {
  errSheet.value = ''
  const v = leggiImporto(fImporto.value)
  if (isNaN(v) || v <= 0) { errSheet.value = 'Importo non valido'; return }
  const aUser = members.value.find((m: any) => m.user_id !== daUser.value)?.user_id
  if (!daUser.value || !aUser) { errSheet.value = 'Scegli chi ha pagato'; return }
  salvando.value = true
  const { data: { session } } = await supabase.auth.getSession()
  const { error } = await supabase.from('regolamenti').insert({
    household_id: household.value.id, da_user: daUser.value, a_user: aUser, importo: v, data: fData.value,
    nota: null, created_by: session?.user.id
  })
  salvando.value = false
  if (error) { errSheet.value = error.message; return }
  fImporto.value = ''
  await carica()
}

async function eliminaPagamento(id: string) {
  if (!confirm('Eliminare questo pagamento?')) return
  const { error } = await supabase.from('regolamenti').delete().eq('id', id)
  if (error) { errSheet.value = error.message; return }
  await carica()
}
</script>
