<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">
    <div class="flex flex-col gap-3 px-3 pt-4">
      <AppHeader title="Partita IVA" indietro="/impostazioni" :avatar="false" />

      <section v-if="pronto" class="card p-5 flex flex-col gap-4">
        <template v-if="!usaFiscale">
          <p class="text-[15px]">{{ senzaPiva ? "Non hai la partita IVA: l'app non ti propone di mettere da parte soldi per le tasse." : 'Se hai la partita IVA, calcolo quanto mettere da parte per le tasse a ogni entrata.' }}</p>
          <button type="button" class="btn-primary w-full" @click="apriFiscale">Ho la partita IVA</button>
          <button v-if="!senzaPiva" type="button" :disabled="loadingTax" class="btn-secondary w-full" @click="maiAvuta">Non ho la partita IVA</button>
          <p v-if="taxError" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ taxError }}</p>
        </template>

        <div v-if="usaFiscale && chiusa" class="flex flex-col gap-3">
          <p class="text-[15px]">Non hai la partita IVA dal {{ dataLunga(chiusa) }}. Le entrate da quel giorno non hanno tasse da mettere da parte.</p>
          <button type="button" :disabled="loadingTax" class="btn-secondary w-full" @click="cambiaStato(true)">Ho di nuovo la partita IVA</button>
        </div>

        <template v-if="usaFiscale">
          <template v-if="!chiusa">
          <div>
            <div class="text-fg-muted text-[13px] mb-2">Regime</div>
          <div class="grid gap-2" role="group" style="grid-template-columns: repeat(3, minmax(0, 1fr))">
            <button type="button" :aria-pressed="pf.regime === 'forfettario'"
              :class="pf.regime === 'forfettario' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full py-3 text-[14px] font-medium truncate px-2" @click="pf.regime = 'forfettario'">Forfettario</button>
            <button type="button" :aria-pressed="pf.regime === 'ordinario'"
              :class="pf.regime === 'ordinario' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full py-3 text-[14px] font-medium truncate px-2" @click="pf.regime = 'ordinario'">Ordinario</button>
            <button type="button" :aria-pressed="pf.regime === 'manuale'"
              :class="pf.regime === 'manuale' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full py-3 text-[14px] font-medium truncate px-2" @click="pf.regime = 'manuale'">Lo so io</button>
          </div>
          </div>

          <template v-if="pf.regime === 'forfettario'">
            <div>
              <label for="im-coeff" class="text-fg-muted text-[13px] block mb-2">Coefficiente di redditività (dipende dal codice ATECO)</label>
              <select id="im-coeff" v-model.number="pf.coeff" class="field">
                <option v-for="c in COEFFICIENTI" :key="c.v" :value="c.v">{{ c.v }}% · {{ c.l }}</option>
              </select>
            </div>
            <div>
              <div class="text-fg-muted text-[13px] mb-2">Imposta sostitutiva</div>
          <div class="grid gap-2" role="group" style="grid-template-columns: repeat(2, minmax(0, 1fr))">
            <button type="button" :aria-pressed="pf.aliquota === 5"
              :class="pf.aliquota === 5 ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full py-3 text-[14px] font-medium truncate px-2" @click="pf.aliquota = 5">5% (primi 5 anni)</button>
            <button type="button" :aria-pressed="pf.aliquota === 15"
              :class="pf.aliquota === 15 ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full py-3 text-[14px] font-medium truncate px-2" @click="pf.aliquota = 15">15%</button>
          </div>
            </div>
          </template>

          <div v-if="pf.regime === 'ordinario'">
            <label for="im-costi" class="text-fg-muted text-[13px] block mb-2">Spese di lavoro deducibili, in % di quello che incassi</label>
            <input id="im-costi" v-model="fCosti" type="text" inputmode="decimal" placeholder="0" class="field" />
            <p v-if="costiDaLavoro !== null" class="text-[13px] text-fg-muted mt-2">
              Le tue spese in {{ nomeCatLavoro }} degli ultimi 12 mesi sono il {{ fmtPct(costiDaLavoro) }}% di quello che hai incassato.
              <button type="button" class="underline underline-offset-4 text-fg" @click="fCosti = fmtPct(costiDaLavoro)">Usa questo valore</button>
            </p>
          </div>

          <div v-if="pf.regime !== 'manuale'">
            <div class="text-fg-muted text-[13px] mb-2">Contributi</div>
          <div class="grid gap-2" role="group" style="grid-template-columns: repeat(2, minmax(0, 1fr))">
            <button type="button" :aria-pressed="pf.cassa === 'gs'"
              :class="pf.cassa === 'gs' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full py-3 text-[14px] font-medium truncate px-2" @click="pf.cassa = 'gs'">INPS Gest. separata</button>
            <button type="button" :aria-pressed="pf.cassa === 'altra'"
              :class="pf.cassa === 'altra' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full py-3 text-[14px] font-medium truncate px-2" @click="pf.cassa = 'altra'">Altra cassa</button>
          </div>
            <input v-if="pf.cassa === 'altra'" v-model="fCassa" type="text" inputmode="decimal" placeholder="Contributi in %, es. 14,5"
              aria-label="Contributi della tua cassa in %" class="field mt-2" />
          </div>

          <div v-if="pf.regime === 'manuale'">
            <label for="im-imposte" class="text-fg-muted text-[13px] block mb-2">Imposte e contributi su quello che incassi senza IVA, in %</label>
            <input id="im-imposte" v-model="impostePct" type="text" inputmode="decimal" placeholder="es. 25" class="field" />
          </div>

          <p v-if="anteprima" class="text-[14px]">
            Sui {{ eur(anteprima.ricavi) }} incassati negli ultimi 12 mesi: circa <b>{{ eur(anteprima.totale) }}</b>
            tra imposte e contributi, il {{ Math.round(anteprima.aliquota) }}%. Ti proporrò di mettere da parte questa quota a ogni entrata, più l'IVA.
          </p>
          <p class="text-fg-muted text-[13px]">Stima, non consulenza fiscale: non conosce detrazioni, crediti né acconti già versati. Nel regime ordinario l'IVA sugli acquisti non è tolta.</p>
          <p v-if="taxError" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ taxError }}</p>
          <p v-if="taxOk" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-success shrink-0" />Salvato</p>
          <button type="button" :disabled="loadingTax" class="btn-primary w-full disabled:opacity-40" @click="salvaTasse">
            {{ loadingTax ? 'Salvataggio…' : 'Salva' }}
          </button>
          <button v-if="!profiloSalvato" type="button" :disabled="loadingTax" class="text-[14px] text-fg-muted underline underline-offset-4 self-start" @click="maiAvuta">Non ho la partita IVA</button>
          </template>

          <template v-if="profiloSalvato && !chiusa">
            <button v-if="!confermaChiudi" type="button" class="text-[14px] text-fg-muted underline underline-offset-4 self-start" @click="confermaChiudi = true">Non ho più la partita IVA</button>
            <div v-else class="flex flex-col gap-2">
              <p class="text-[14px]">Da oggi le nuove entrate non avranno tasse da mettere da parte. Le tasse sulle entrate di prima restano nel fondo finché non le paghi.</p>
              <button type="button" :disabled="loadingTax" class="btn-secondary w-full" @click="cambiaStato(false)">Conferma: non ho più la partita IVA</button>
              <button type="button" :disabled="loadingTax" class="text-[14px] text-fg-muted underline underline-offset-4 self-start" @click="maiAvuta">Non l'ho mai avuta: togli tutte le tasse</button>
            </div>
          </template>
        </template>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ProfiloFiscale } from '~/utils/stimaTasse'
import { chiusaIl } from '~/utils/stimaTasse'
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const { household, loadHousehold } = useHousehold()

const parseNum = (v: string) => leggiImporto(v)
const eur = (n: number) => `${n < 0 ? '−' : ''}€${Math.abs(n).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const pronto = ref(false)
const miaId = ref('')
const categorie = ref<any[]>([])
const categorieSpesa = computed(() => categorie.value.filter((c: any) => c.type === 'spesa'))

// partita IVA / tasse
const impostePct = ref('')
const fiscaleAperto = ref(false)
const taxOk = ref(false)
const taxError = ref('')
const loadingTax = ref(false)
const pctSalvata = ref(0)
const profiloSalvato = ref(false)
const confermaChiudi = ref(false)
const senzaPiva = ref(false) // ha detto di non avere la partita IVA
function apriFiscale() {
  fiscaleAperto.value = true
  if (pf.regime === 'nessuna') {
    pf.regime = 'forfettario'
    // prima non l'avevi: le tasse contano solo da oggi
    pf.periodi = [{ dal: new Date().toLocaleDateString('sv-SE'), al: null }]
  }
}
// "non ho la partita IVA": niente tasse, nemmeno sulle entrate passate
async function maiAvuta() {
  taxError.value = ''
  loadingTax.value = true
  const err = await aggiornaMembro({ profilo_fiscale: { ...PROFILO_VUOTO, regime: 'nessuna' }, accantonamento_pct: null })
  loadingTax.value = false
  if (err) { taxError.value = err; return }
  pf.regime = 'nessuna'
  delete pf.periodi
  senzaPiva.value = true
  profiloSalvato.value = false
  pctSalvata.value = 0
  fiscaleAperto.value = false
  confermaChiudi.value = false
}
const chiusa = computed(() => (profiloSalvato.value ? chiusaIl(pf) : null))
const dataLunga = (d: string) => new Date(d).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })
const pf = reactive<ProfiloFiscale>({ ...PROFILO_VUOTO })
const fCosti = ref('')
const fCassa = ref('')
const COEFFICIENTI = [
  { v: 78, l: 'professionisti, servizi' },
  { v: 67, l: 'altre attività' },
  { v: 86, l: 'costruzioni, immobili' },
  { v: 62, l: 'intermediari del commercio' },
  { v: 54, l: 'ambulanti non alimentari' },
  { v: 40, l: 'commercio, alloggio, ristorazione' }
]
const { leggiImpostazioni } = useRisparmio()
const mieEntrate = ref<any[]>([])
const mieSpese = ref<any[]>([])

// ---- incassi e spese di lavoro, per l'anteprima ----
// Supabase restituisce al massimo 1000 righe per richiesta
async function leggiPagine(costruisci: (da: number, a: number) => any): Promise<any[]> {
  const righe: any[] = []
  for (let da = 0; ; da += 1000) {
    const { data, error } = await costruisci(da, da + 999)
    if (error || !data) break
    righe.push(...data)
    if (data.length < 1000) break
  }
  return righe
}

async function caricaMieiDati() {
  const hid = household.value?.id
  if (!hid || !miaId.value) return
  const [g, s] = await Promise.all([
    leggiPagine((da, a) => (supabase as any).from('guadagni')
      .select('id, importo, iva, data, categoria_id').eq('household_id', hid).eq('chi_guadagna', miaId.value)
      .order('id').range(da, a)),
    leggiPagine((da, a) => (supabase as any).from('spese')
      .select('id, importo, data, categoria_id').eq('household_id', hid)
      .eq('pagatore_tipo', 'membro').eq('chi_paga', miaId.value)
      .order('id').range(da, a))
  ])
  mieEntrate.value = entrateDaLavoro(g, categorie.value)
  mieSpese.value = s
}

async function caricaTasse() {
  if (!household.value || !miaId.value) return
  const imp = await leggiImpostazioni(household.value.id, miaId.value)
  const { data: me } = await (supabase as any).from('household_members')
    .select('accantonamento_pct')
    .eq('household_id', household.value.id).eq('user_id', miaId.value).maybeSingle()
  const manuale = me?.accantonamento_pct != null ? Number(me.accantonamento_pct) : null
  senzaPiva.value = imp.profilo?.regime === 'nessuna'
  profiloSalvato.value = !!imp.profilo && !senzaPiva.value
  const p = imp.profilo ?? { ...PROFILO_VUOTO, ...(manuale ? { regime: 'manuale' as const, manualePct: manuale } : {}) }
  Object.assign(pf, p)
  impostePct.value = p.regime === 'manuale' && p.manualePct ? String(p.manualePct).replace('.', ',') : (manuale != null ? String(manuale).replace('.', ',') : '')
  fCosti.value = p.costiPct ? String(p.costiPct).replace('.', ',') : ''
  fCassa.value = p.cassaPct ? String(p.cassaPct).replace('.', ',') : ''
  pctSalvata.value = Number(me?.accantonamento_pct) || 0
  await caricaMieiDati()
}

// il modulo fiscale è attivo se lo apri tu, se c'è già un profilo o un'imposta, o se hai entrate con IVA
const usaFiscale = computed(() =>
  fiscaleAperto.value || (!senzaPiva.value && (profiloSalvato.value || pctSalvata.value > 0 || mieEntrate.value.some((g: any) => Number(g.iva) > 0)))
)

const pctDa = (v: string) => (v.trim() === '' ? 0 : parseNum(v))
// il profilo come è scritto adesso nel modulo (null se un numero non è valido)
const profiloForm = computed<ProfiloFiscale | null>(() => {
  const costi = pctDa(fCosti.value), cassa = pctDa(fCassa.value), man = pctDa(impostePct.value)
  if ([costi, cassa, man].some(n => isNaN(n) || n < 0 || n > 100)) return null
  return { ...pf, costiPct: costi, cassaPct: cassa, manualePct: man }
})

const anteprima = computed(() => {
  const p = profiloForm.value
  if (!p || p.regime === 'manuale') return null
  const d = new Date(); d.setFullYear(d.getFullYear() - 1)
  const da = d.toLocaleDateString('sv-SE')
  const ricavi = mieEntrate.value.filter((g: any) => g.data > da).reduce((t: number, g: any) => t + Number(g.importo) - (Number(g.iva) || 0), 0)
  if (ricavi <= 0) return null
  return { ricavi, ...stimaTasse(ricavi, p) }
})

// spese di lavoro vere, in % degli incassi degli ultimi 12 mesi (per il regime ordinario)
const fmtPct = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',')
const nomeCatLavoro = computed(() => categorieSpesa.value.find((c: any) => ruoloCategoria(c) === 'spese_lavoro')?.name || 'Lavoro')
const costiDaLavoro = computed<number | null>(() => {
  const ids = idsConRuolo(categorieSpesa.value, 'spese_lavoro')
  if (!ids.size) return null
  const d = new Date(); d.setFullYear(d.getFullYear() - 1)
  const da = d.toLocaleDateString('sv-SE')
  const ricavi = mieEntrate.value.filter((g: any) => g.data > da).reduce((t: number, g: any) => t + Number(g.importo) - (Number(g.iva) || 0), 0)
  const costi = mieSpese.value.filter((s: any) => s.data > da && ids.has(s.categoria_id)).reduce((t: number, s: any) => t + Number(s.importo), 0)
  if (ricavi <= 0 || costi <= 0) return null
  return Math.min(100, (costi / ricavi) * 100)
})

// ---- salvataggi ----
async function aggiornaMembro(campi: Record<string, any>) {
  const { data, error } = await (supabase as any).from('household_members')
    .update(campi)
    .eq('household_id', household.value.id).eq('user_id', miaId.value)
    .select('user_id')
  if (error) return error.message as string
  if (!data?.length) return 'Non sono riuscita a salvare'
  return ''
}

async function salvaTasse() {
  taxError.value = ''
  taxOk.value = false
  const p = profiloForm.value
  if (!p) { taxError.value = 'Le percentuali vanno da 0 a 100'; return }
  loadingTax.value = true
  // accantonamento_pct resta la percentuale "a mano" (la usa anche chi non ha ancora il profilo)
  const manuale = p.regime === 'manuale' ? (impostePct.value.trim() === '' ? null : p.manualePct) : pctSalvata.value || null
  let err = await aggiornaMembro({ profilo_fiscale: p, accantonamento_pct: manuale })
  if (err && p.regime === 'manuale') {
    // colonna profilo_fiscale non ancora creata: basta la percentuale
    err = await aggiornaMembro({ accantonamento_pct: manuale })
  } else if (err) {
    err = `Per il calcolo automatico serve l'aggiornamento del database (${err})`
  }
  loadingTax.value = false
  if (err) { taxError.value = err; return }
  pctSalvata.value = manuale ?? 0
  profiloSalvato.value = true
  senzaPiva.value = false
  taxOk.value = true
}

// apre o chiude la partita IVA da oggi; i periodi passati restano per il fondo tasse
async function cambiaStato(apri: boolean) {
  taxError.value = ''
  const p = profiloForm.value
  if (!p) { taxError.value = 'Le percentuali vanno da 0 a 100'; return }
  const oggi = new Date().toLocaleDateString('sv-SE')
  const ieri = (() => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toLocaleDateString('sv-SE') })()
  const periodi = (p.periodi ?? [{ dal: null, al: null }]).map(x => ({ ...x }))
  if (apri) periodi.push({ dal: oggi, al: null })
  else periodi[periodi.length - 1]!.al = ieri
  loadingTax.value = true
  const err = await aggiornaMembro({ profilo_fiscale: { ...p, periodi } })
  loadingTax.value = false
  if (err) { taxError.value = err; return }
  pf.periodi = periodi
  confermaChiudi.value = false
}

onMounted(async () => {
  await loadHousehold()
  const { data: { session } } = await supabase.auth.getSession()
  miaId.value = session?.user?.id || ''
  const { data: cats } = await (supabase as any)
    .from('categories')
    .select('*')
    .eq('household_id', household.value?.id)
  categorie.value = cats || []

  await caricaTasse()
  pronto.value = true
})
</script>
