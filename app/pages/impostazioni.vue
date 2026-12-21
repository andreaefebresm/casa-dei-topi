<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">
    <div class="flex flex-col gap-3 px-3 pt-4">

      <AppHeader title="Impostazioni" indietro="/" :avatar="false" />

      <h2 class="titolo text-[30px] px-1 pt-3">Tu</h2>

      <!-- profilo -->
      <section class="card p-5 flex flex-col gap-4">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Il tuo profilo</div>
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-full bg-primary text-primary-fg flex items-center justify-center font-display text-[20px] shrink-0">
            {{ mioDisplayName?.charAt(0)?.toUpperCase() || '?' }}
          </div>
          <div class="flex-1 min-w-0">
            <div>{{ mioDisplayName }}</div>
            <div class="text-fg-muted text-[13px] truncate">{{ session?.user?.email }}</div>
          </div>
        </div>
        <div>
          <label for="im-nome" class="text-fg-muted text-[13px] block mb-2">Il tuo nome nell'app</label>
          <input id="im-nome" v-model="nuovoDisplayName" type="text" :placeholder="mioDisplayName || 'es. Bini'" class="field" />
        </div>
        <p v-if="displayNameOk" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-success shrink-0" />Nome aggiornato</p>
        <p v-if="displayNameError" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ displayNameError }}</p>
        <button type="button" :disabled="loadingDisplayName" class="btn-primary w-full disabled:opacity-40" @click="aggiornaDisplayName">
          {{ loadingDisplayName ? 'Salvataggio…' : 'Aggiorna nome' }}
        </button>
      </section>

      <!-- partita IVA (facoltativa) -->
      <section id="tasse" class="card p-5 flex flex-col gap-4">
        <div class="flex items-center justify-between gap-3">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Partita IVA e tasse</div>
          <button v-if="!usaFiscale" type="button" class="text-[14px] underline underline-offset-4" @click="apriFiscale">Ho la partita IVA</button>
        </div>
        <p v-if="senzaPiva && !fiscaleAperto" class="text-[14px] text-fg-muted -mt-2">Non hai la partita IVA: l'app non ti propone di mettere da parte soldi per le tasse.</p>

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
          <p v-if="taxError" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ taxError }}</p>
          <p v-if="taxOk" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-success shrink-0" />Salvato</p>
          <button type="button" :disabled="loadingTax" class="btn-primary w-full disabled:opacity-40" @click="salvaTasse">
            {{ loadingTax ? 'Salvataggio…' : 'Salva' }}
          </button>
          <button v-if="!profiloSalvato" type="button" :disabled="loadingTax" class="text-[14px] text-fg-muted underline underline-offset-4 self-start" @click="maiAvuta">Non ho la partita IVA</button>
          </template>

          <div v-if="fondo" class="border-t border-border pt-4 flex flex-col gap-2 text-[14px]">
            <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-1">Fondo tasse</div>
            <div class="flex justify-between"><span class="text-fg-muted">IVA incassata</span><span>{{ eur(fondo.iva) }}</span></div>
            <div class="flex justify-between"><span class="text-fg-muted">Imposte e contributi stimati</span><span>{{ eur(fondo.imposte) }}</span></div>
            <div class="flex justify-between"><span class="text-fg-muted">Pagato in Tasse</span><span>{{ eur(fondo.pagato) }}</span></div>
            <div class="flex justify-between items-center border-t border-border pt-3 mt-1">
              <span>Fondo</span>
              <span class="font-display text-[22px]">{{ eur(fondo.totale) }}</span>
            </div>
            <p class="text-fg-muted text-[13px]">Stima, non consulenza fiscale: non conosce detrazioni, crediti né acconti già versati. Nel regime ordinario l'IVA sugli acquisti non è tolta.</p>
          </div>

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

      <ThemeSwitch />

      <!-- password -->
      <section class="card p-5 flex flex-col gap-4">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Cambia password</div>
        <div>
          <label for="im-pw" class="text-fg-muted text-[13px] block mb-2">Nuova password</label>
          <input id="im-pw" v-model="nuovaPassword" type="password" placeholder="••••••••" autocomplete="new-password" class="field" />
        </div>
        <div>
          <label for="im-pw2" class="text-fg-muted text-[13px] block mb-2">Conferma nuova password</label>
          <input id="im-pw2" v-model="confermaPassword" type="password" placeholder="••••••••" autocomplete="new-password" class="field" />
        </div>
        <p v-if="passwordError" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ passwordError }}</p>
        <p v-if="passwordOk" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-success shrink-0" />Password aggiornata</p>
        <button type="button" :disabled="loadingPassword" class="btn-primary w-full disabled:opacity-40" @click="cambiaPassword">
          {{ loadingPassword ? 'Aggiornamento…' : 'Aggiorna password' }}
        </button>
      </section>

      <h2 class="titolo text-[30px] px-1 pt-3">Voi</h2>

      <!-- casa -->
      <section class="card p-5 flex flex-col gap-4">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Casa</div>
        <div>
          <label for="im-casa" class="text-fg-muted text-[13px] block mb-2">Nome</label>
          <input id="im-casa" v-model="nomeHousehold" type="text" :placeholder="household?.name" class="field" />
        </div>
        <p v-if="householdOk" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-success shrink-0" />Nome aggiornato</p>
        <p v-if="householdError" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ householdError }}</p>
        <button type="button" :disabled="loadingHousehold" class="btn-primary w-full disabled:opacity-40" @click="aggiornaHousehold">
          {{ loadingHousehold ? 'Salvataggio…' : 'Aggiorna nome' }}
        </button>
      </section>

      <!-- membri -->
      <section class="card px-5 pt-5 pb-2">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Membri</div>
        <div v-for="(m, i) in members" :key="m.user_id" class="flex items-center justify-between py-3.5"
          :class="i < members.length - 1 ? 'border-b border-border' : ''">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-9 h-9 rounded-full bg-primary text-primary-fg flex items-center justify-center font-display shrink-0">
              {{ m.display_name?.charAt(0)?.toUpperCase() }}
            </div>
            <span class="truncate">{{ m.display_name }}</span>
          </div>
          <span class="font-label text-[11px] uppercase tracking-[0.04em] text-fg-muted shrink-0">{{ m.role }}</span>
        </div>
      </section>

      <!-- invita -->
      <section class="card p-5 flex flex-col gap-4">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Invita qualcuno</div>
        <p class="text-fg-muted text-[14px]">Il codice vale 7 giorni.</p>
        <div v-if="codice" class="bg-surface-muted rounded-2xl px-4 py-3.5 flex justify-between items-center">
          <span class="font-display text-[24px] tracking-[0.25em]">{{ codice }}</span>
          <button type="button" class="text-fg-muted text-[14px] underline underline-offset-4" @click="copia">{{ copiato ? 'Copiato' : 'Copia' }}</button>
        </div>
        <button type="button" :disabled="loadingCodice" class="btn-primary w-full disabled:opacity-40" @click="generaCodice">
          {{ loadingCodice ? 'Generazione…' : codice ? 'Genera nuovo codice' : 'Genera codice' }}
        </button>
      </section>

      <!-- categorie -->
      <NuxtLink to="/categorie" class="card p-5 flex items-center justify-between gap-3">
        <span class="flex flex-col">
          <span>Categorie</span>
          <span class="text-fg-muted text-[13px]">Nomi, icone, spese fisse</span>
        </span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
      </NuxtLink>

      <!-- ricorrenti -->
      <NuxtLink to="/ricorrenti" class="card p-5 flex items-center justify-between">
        <span>Ricorrenti</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
      </NuxtLink>

      <NuxtLink to="/noi" class="card p-5 flex items-center justify-between">
        <span>Divisione e privacy</span><span class="text-fg-muted">in Noi ›</span>
      </NuxtLink>

      <button type="button" class="text-fg-muted text-[14px] text-center underline underline-offset-4 py-6" @click="logout">
        Esci dall'account
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ProfiloFiscale } from '~/utils/stimaTasse'
import { chiusaIl } from '~/utils/stimaTasse'
import type { Fondo } from '~/composables/useRisparmio'
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const router = useRouter()
const { household, members, loadHousehold } = useHousehold()

// data locale (toISOString darebbe la data UTC)
const oggi = () => new Date().toLocaleDateString('sv-SE')
const parseNum = (v: string) => leggiImporto(v)
const eur = (n: number) => `${n < 0 ? '−' : ''}€${Math.abs(n).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const session = ref<any>(null)
const mioDisplayName = ref('')
const nuovoDisplayName = ref('')
const displayNameOk = ref(false)
const displayNameError = ref('')
const loadingDisplayName = ref(false)

const nomeHousehold = ref('')
const householdOk = ref(false)
const householdError = ref('')
const loadingHousehold = ref(false)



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

const codice = ref('')
const copiato = ref(false)
const loadingCodice = ref(false)

const nuovaPassword = ref('')
const confermaPassword = ref('')
const passwordError = ref('')
const passwordOk = ref(false)
const loadingPassword = ref(false)

const miaId = computed(() => session.value?.user?.id as string | undefined)
const partner = computed(() => members.value.find(m => m.user_id !== miaId.value))





// ---- dati per fondo tasse e controllo di realismo ----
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

const fondo = computed<Fondo | null>(() => {
  if (!usaFiscale.value || !profiloForm.value) return null
  const p = profiloForm.value
  const tasse = idsConRuolo(categorieSpesa.value, 'tasse')
  const pagato = mieSpese.value.filter((s: any) => tasse.has(s.categoria_id)).reduce((t: number, r: any) => t + Number(r.importo), 0)
  const imp = p.regime === 'manuale'
    ? { pct: null, mensile: null, impostePct: p.manualePct, profilo: null }
    : { pct: null, mensile: null, impostePct: 0, profilo: p }
  return calcolaFondo(mieEntrate.value, imp, pagato)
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
  const { data: { session: s } } = await supabase.auth.getSession()
  session.value = s
  const me = members.value.find(m => m.user_id === s?.user?.id)
  mioDisplayName.value = me?.display_name || ''
  nomeHousehold.value = household.value?.name || ''

  const { data: cats } = await (supabase as any)
    .from('categories')
    .select('*')
    .eq('household_id', household.value?.id)
  categorie.value = cats || []

  await caricaTasse()
})




async function aggiornaDisplayName() {
  displayNameError.value = ''
  displayNameOk.value = false
  if (!nuovoDisplayName.value.trim()) {
    displayNameError.value = 'Inserisci un nome'
    return
  }
  loadingDisplayName.value = true
  const { error } = await (supabase as any)
    .from('household_members')
    .update({ display_name: nuovoDisplayName.value.trim() })
    .eq('user_id', session.value?.user?.id)
    .eq('household_id', household.value?.id)
  if (error) {
    displayNameError.value = error.message
  } else {
    mioDisplayName.value = nuovoDisplayName.value.trim()
    useState<string>('mioNome', () => '').value = mioDisplayName.value
    nuovoDisplayName.value = ''
    displayNameOk.value = true
    await loadHousehold()
  }
  loadingDisplayName.value = false
}

async function aggiornaHousehold() {
  householdError.value = ''
  householdOk.value = false
  if (!nomeHousehold.value.trim()) {
    householdError.value = 'Inserisci un nome'
    return
  }
  loadingHousehold.value = true
  const { error } = await (supabase as any)
    .from('households')
    .update({ name: nomeHousehold.value.trim() })
    .eq('id', household.value?.id)
  if (error) {
    householdError.value = error.message
  } else {
    householdOk.value = true
    await loadHousehold()
  }
  loadingHousehold.value = false
}

async function generaCodice() {
  loadingCodice.value = true
  const { data, error } = await (supabase.rpc as any)('create_invite', {
    p_household_id: household.value.id
  })
  if (!error) codice.value = data
  loadingCodice.value = false
}

async function copia() {
  await navigator.clipboard.writeText(codice.value)
  copiato.value = true
  setTimeout(() => copiato.value = false, 2000)
}

async function cambiaPassword() {
  passwordError.value = ''
  passwordOk.value = false
  if (!nuovaPassword.value) { passwordError.value = 'Inserisci una password'; return }
  if (nuovaPassword.value !== confermaPassword.value) { passwordError.value = 'Le password non coincidono'; return }
  if (nuovaPassword.value.length < 6) { passwordError.value = 'Minimo 6 caratteri'; return }
  loadingPassword.value = true
  const { error } = await supabase.auth.updateUser({ password: nuovaPassword.value })
  if (error) { passwordError.value = error.message }
  else { passwordOk.value = true; nuovaPassword.value = ''; confermaPassword.value = '' }
  loadingPassword.value = false
}

async function logout() {
  await supabase.auth.signOut()
  router.push('/login')
}
</script>