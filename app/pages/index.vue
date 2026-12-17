<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">

    <div v-if="loading || !pronto" class="flex items-center justify-center p-12">
      <div class="font-label text-[11px] uppercase tracking-[0.18em] text-fg-muted">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-3 px-3 pt-4">

      <!-- in alto: testo piccolo a sinistra, profilo a destra (come nel riferimento) -->
      <div class="flex items-start justify-between px-1 font-serif text-[17px] leading-snug">
        <div>
          <div>Ciao {{ mioNome }}</div>
          <div class="text-fg-muted">{{ oggiLungo }}</div>
        </div>
        <NuxtLink to="/impostazioni" class="text-fg-muted">Profilo</NuxtLink>
      </div>

      <!-- schede grandi che scorrono di lato -->
      <nav class="schede mt-16" aria-label="Sezioni">
        <span class="scheda" aria-current="page" aria-pressed="true">Conti</span>
        <NuxtLink to="/transazioni" class="scheda">Movimenti<sup class="apice">({{ numMese }})</sup></NuxtLink>
        <NuxtLink v-if="members.length === 2" to="/saldo" class="scheda">Saldo</NuxtLink>
        <NuxtLink to="/report" class="scheda">Report</NuxtLink>
      </nav>
      <!-- griglia a tessere -->
      <div v-if="contoCorrente" class="grid grid-cols-3 gap-1">

        <!-- disponibile: tessera grande con l'"illustrazione" delle categorie del mese -->
        <section v-if="disp" class="col-span-3 tessera-b !p-0 overflow-hidden">
          <div class="px-4 pt-4 flex items-start justify-between gap-3">
            <h2 class="font-display uppercase text-[19px] leading-[1.05] tracking-[-0.01em]">
              {{ disp.disponibile < 0 ? 'Sei sotto di' : 'Puoi spendere' }}<br />fino a fine mese
            </h2>
            <span class="didascalia pt-0.5">circa</span>
          </div>
          <div class="font-serif text-[64px] leading-none text-center mt-5 tracking-[-0.02em] flex items-center justify-center gap-3"
            :class="disp.disponibile < 0 ? 'text-danger' : ''">
            {{ eur0(Math.abs(dispArrotondato)) }}
          </div>
          <p class="didascalia text-center mt-2">senza le entrate che non hai ancora incassato</p>

          <!-- forme delle categorie: grandi quanto la spesa del mese -->
          <div v-if="nuvola.length" class="mt-4 flex items-end justify-center gap-1 px-4 pb-1" aria-hidden="true">
            <IconaCategoria v-for="n in nuvola" :key="n.id" :nome="n.nome" :emoji="n.icona" :size="n.size" />
          </div>
          <p v-if="nuvola.length" class="didascalia text-center pb-3">dove sono andati i tuoi soldi a {{ meseNome }}</p>

          <div class="px-4 pb-4 text-center">
            <button type="button" class="freccia" @click="mostraCalcolo = !mostraCalcolo">
              {{ mostraCalcolo ? 'Nascondi il calcolo' : 'Come si calcola' }}
            </button>
        <div v-if="mostraCalcolo" class="mt-4 flex flex-col gap-2 text-[14px] text-left">
          <div class="flex justify-between"><span class="text-fg-muted">Saldo day by day</span><span>{{ eur2(disp.saldo) }}</span></div>
          <div class="flex justify-between">
            <span class="text-fg-muted">Spese fisse ancora da pagare</span><span>−{{ eur2(disp.fisseRestanti) }}</span>
          </div>
          <div v-for="d in disp.dettaglio" :key="d.id" class="flex justify-between text-[13px] text-fg-muted pl-3">
            <span>{{ d.name }}{{ d.esatta ? '' : ' (stima)' }}</span><span>{{ eur2(d.restante) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-fg-muted">Risparmio ancora da mettere da parte</span><span>−{{ eur2(disp.risparmioAncora) }}</span>
          </div>
          <div class="flex justify-between border-t border-border pt-2 mt-1">
            <span>Disponibile</span><span class="font-semibold">{{ eur2(disp.disponibile) }}</span>
          </div>
          <p v-if="fisse.length === 0" class="text-[13px] text-fg-muted">
            Non hai ancora segnato nessuna spesa fissa, quindi il numero è ottimistico.
          </p>
          <p v-else-if="disp.mesiStorico === 0" class="text-[13px] text-fg-muted">
            Non c'è ancora uno storico di mesi completi: le fisse senza ricorrenza valgono zero.
          </p>
          <p v-if="risparmioTarget === 0" class="text-[13px] text-fg-muted">
            Nessun obiettivo di risparmio impostato (Impostazioni → Risparmio).
          </p>
          <p v-if="contoBuoni" class="text-[13px] text-fg-muted">I buoni pasto non sono contati: non si possono usare per le spese fisse.</p>
          <button type="button" class="self-start text-[14px] underline underline-offset-4" @click="apri('fisse')">
            {{ fisse.length ? 'Modifica le spese fisse' : 'Scegli le spese fisse' }}
          </button>
        </div>
          </div>
        </section>

        <!-- numeri piccoli: etichetta in alto, cifra in basso -->
        <section v-for="t in tessere" :key="t.l" class="tessera-b items-center text-center min-h-[118px]">
          <div class="didascalia">{{ t.l }}</div>
          <div class="font-serif text-[27px] leading-none tracking-[-0.02em] whitespace-nowrap"
            :class="t.warn ? 'text-warning' : ''">{{ t.v }}</div>
        </section>

        <!-- saldo con il partner: tessera larga a sinistra -->
        <NuxtLink v-if="members.length === 2" to="/saldo" class="col-span-2 row-span-2 tessera-b items-center text-center">
          <div class="didascalia">Saldo con {{ altroNome }}</div>
          <div>
            <div class="font-display uppercase text-[19px] leading-[1.05]">{{ saldoTitolo }}</div>
            <div class="font-serif text-[44px] leading-none mt-3 tracking-[-0.02em]">{{ saldoCifra }}</div>
          </div>
          <span class="freccia">Apri il saldo</span>
        </NuxtLink>

        <!-- a destra: tessera piccola sopra, bottone tondo sotto -->
        <button type="button" class="tessera-b items-center justify-center !min-h-0 aspect-square font-serif text-[18px]"
          :class="members.length === 2 ? '' : 'col-span-1'" @click="apri('riallinea')">Riallinea</button>
        <button type="button" class="tondo-b" @click="contoRisparmio ? apri('sposta') : apri('risparmio')">
          {{ contoRisparmio ? 'Sposta' : 'Risparmio' }}
        </button>

        <button v-if="!contoBuoni" type="button" class="col-span-3 tessera-b !min-h-0 !flex-row items-center justify-between py-3.5"
          @click="apri('buoni')">
          <span class="didascalia">Hai i buoni pasto?</span><span class="freccia">Aggiungili</span>
        </button>
      </div>

      <!-- ultimi movimenti -->
      <section class="tessera-b !block px-5 pt-4 pb-2">
        <div class="flex items-baseline justify-between">
          <h2 class="font-display uppercase text-[19px]">Ultimi movimenti</h2>
          <NuxtLink to="/transazioni" class="didascalia">tutti</NuxtLink>
        </div>
        <p v-if="recenti.length === 0" class="py-6 text-center text-[14px] text-fg-muted">Ancora niente: aggiungi la prima spesa con il +</p>
        <NuxtLink v-for="(r, i) in recenti" :key="r.chiave" to="/transazioni" class="flex items-center gap-3 py-3.5"
          :class="i < recenti.length - 1 ? 'border-b border-border' : ''">
          <IconaCategoria :nome="r.nomeCat" :emoji="r.icona" :entrata="r.entrata" :size="44" />
          <div class="flex-1 min-w-0">
            <div class="truncate">{{ r.titolo }}</div>
            <div class="text-fg-muted text-[13px]">{{ formatData(r.data) }}</div>
          </div>
          <div class="shrink-0 whitespace-nowrap" :class="r.entrata ? 'text-success' : ''">
            {{ r.entrata ? '+' : '−' }}{{ eur2(r.importo) }}
          </div>
        </NuxtLink>
      </section>
    </div>

    <!-- primo accesso: tutti e due i conti -->
    <BottomSheet :open="sheet === 'iniziale'" title="I tuoi conti" @close="chiudi">
      <p class="text-[14px] text-fg-muted mb-4">
        Scrivi quanti soldi ci sono adesso. Il saldo vale a fine giornata di oggi: da domani l'app lo aggiorna con le tue spese ed entrate.
      </p>
      <label for="sh-cor" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Conto day by day (€)</label>
      <input id="sh-cor" v-model="fImporto" type="text" inputmode="decimal" placeholder="0,00" class="field" />
      <label for="sh-ris" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mt-4 mb-2">Conto risparmio (€), se ce l'hai</label>
      <input id="sh-ris" v-model="fRisp" type="text" inputmode="decimal" placeholder="Lascia vuoto se non ce l'hai" class="field" />
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-4" @click="salvaIniziale">
        {{ salvando ? 'Salvo…' : 'Salva' }}
      </button>
    </BottomSheet>

    <!-- imposta saldo (day by day, risparmio o buoni pasto) -->
    <BottomSheet :open="sheet === 'corrente' || sheet === 'risparmio' || sheet === 'buoni'"
      :title="sheet === 'risparmio' ? 'Conto risparmio' : sheet === 'buoni' ? 'Buoni pasto' : 'Conto day by day'" @close="chiudi">
      <p class="text-[14px] text-fg-muted mb-4">
        {{ sheet === 'risparmio'
          ? 'Quanti soldi ci sono adesso sul conto risparmio?'
          : sheet === 'buoni'
            ? 'Quanti soldi ti restano adesso sui buoni pasto?'
            : 'Quanti soldi ci sono adesso sul conto che usi ogni giorno?' }}
        Il saldo vale a fine giornata di oggi: da domani l'app lo aggiorna con le tue spese ed entrate.
      </p>
      <p v-if="sheet === 'buoni'" class="text-[14px] text-fg-muted mb-4">
        Poi, in Aggiungi, scegli "Buoni pasto" quando li ricevi (entrata) o quando li usi (uscita): non toccano il conto day by day.
      </p>
      <label for="sh-saldo" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Saldo attuale (€)</label>
      <input id="sh-saldo" v-model="fImporto" type="text" inputmode="decimal" placeholder="0,00" class="field" />
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-4"
        @click="salvaConto(sheet === 'risparmio' ? 'risparmio' : sheet === 'buoni' ? 'buoni' : 'corrente')">
        {{ salvando ? 'Salvo…' : 'Salva' }}
      </button>
    </BottomSheet>

    <!-- sposta soldi -->
    <BottomSheet :open="sheet === 'sposta'" title="Sposta soldi" @close="chiudi">
      <div class="grid grid-cols-1 gap-2 mb-4" role="group" aria-label="Direzione">
        <button type="button" :aria-pressed="direzione === 'versoRisparmio'"
          :class="direzione === 'versoRisparmio' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
          class="rounded-full py-3 text-[14px] font-medium" @click="direzione = 'versoRisparmio'">Day by day → Risparmio</button>
        <button type="button" :aria-pressed="direzione === 'versoCorrente'"
          :class="direzione === 'versoCorrente' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
          class="rounded-full py-3 text-[14px] font-medium" @click="direzione = 'versoCorrente'">Risparmio → Day by day</button>
      </div>
      <label for="sh-imp" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Importo (€)</label>
      <input id="sh-imp" v-model="fImporto" type="text" inputmode="decimal" placeholder="0,00" class="field" />
      <label for="sh-data" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mt-4 mb-2">Data</label>
      <input id="sh-data" v-model="fData" type="date" class="field" />
      <label for="sh-nota" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mt-4 mb-2">Nota (facoltativa)</label>
      <input id="sh-nota" v-model="fNota" type="text" placeholder="es. emergenza, tasse" class="field" />
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-4" @click="sposta">
        {{ salvando ? 'Salvo…' : 'Sposta' }}
      </button>
    </BottomSheet>

    <!-- riallinea -->
    <BottomSheet :open="sheet === 'riallinea'" title="Riallinea il saldo" @close="chiudi">
      <div v-if="contiRiallinea.length > 1" class="grid gap-2 mb-4" role="group" aria-label="Conto"
        :style="{ gridTemplateColumns: `repeat(${contiRiallinea.length}, minmax(0, 1fr))` }">
        <button v-for="o in contiRiallinea" :key="o.k" type="button" :aria-pressed="contoScelto === o.k"
          :class="contoScelto === o.k ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
          class="rounded-full py-3 text-[14px] font-medium" @click="contoScelto = o.k">{{ o.l }}</button>
      </div>
      <p class="text-[14px] text-fg-muted mb-4">
        Scrivi il saldo che vedi in banca adesso. L'app registra la differenza come "Non registrato".
      </p>
      <label for="sh-reale" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Saldo reale (€)</label>
      <input id="sh-reale" v-model="fImporto" type="text" inputmode="decimal" placeholder="0,00" class="field" />
      <p v-if="differenza !== null" class="mt-3 text-[14px]">
        Saldo nell'app: {{ eur2(saldoScelto) }} ·
        <span v-if="Math.abs(differenza) < 0.005">nessuna differenza</span>
        <span v-else>{{ differenza > 0 ? 'mancano nell\'app' : 'in più nell\'app' }} {{ eur2(Math.abs(differenza)) }}</span>
      </p>
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando || differenza === null" class="btn-primary h-14 w-full mt-4" @click="riallinea">
        {{ salvando ? 'Salvo…' : 'Riallinea' }}
      </button>
    </BottomSheet>

    <!-- spese fisse -->
    <BottomSheet :open="sheet === 'fisse'" title="Spese fisse" @close="chiudi">
      <p class="text-[14px] text-fg-muted mb-4">
        Segna le categorie che si ripetono ogni mese (affitto, utenze, abbonamenti). L'app le tiene da parte nel calcolo di quanto puoi spendere.
      </p>
      <div class="flex flex-col">
        <label v-for="c in categorieSpesa" :key="c.id" class="flex items-center gap-3 py-3 border-b border-border last:border-b-0 cursor-pointer">
          <IconaCategoria :nome="c.name" :emoji="c.icon" :size="36" />
          <span class="flex-1 min-w-0 truncate">{{ c.name }}</span>
          <input type="checkbox" :checked="!!c.fissa" class="h-6 w-6 shrink-0 accent-[rgb(var(--primary))]" @change="alternaFissa(c, $event)" />
        </label>
      </div>
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
    </BottomSheet>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient() as any
const { household, members, loading, loadHousehold } = useHousehold()
const { calcola } = useSaldo()
const { genera } = useRicorrenti()
const { caricaConti, saldoConto, calcolaDisponibile } = useConti()

const f0 = (n: number) => Math.round(n).toLocaleString('it-IT')
const f2 = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const eur0 = (n: number) => `${n < 0 ? '−' : ''}€${f0(Math.abs(n))}`
const eur2 = (n: number) => `${n < 0 ? '−' : ''}€${f2(Math.abs(n))}`
const oggiStr = () => new Date().toLocaleDateString('sv-SE')
const formatData = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })

// "1.240,50" → 1240.5 ; "1240.50" → 1240.5 ; ammette il segno meno
function num(s: string): number {
  let t = (s ?? '').trim().replace(/\s/g, '').replace('€', '')
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.')
  return parseFloat(t)
}

type TipoConto = 'corrente' | 'risparmio' | 'buoni'

const pronto = ref(false)
const mioId = ref('')
const categorie = ref<any[]>([])
const risparmioTarget = ref(0)
const contiErrore = ref('')
const contoCorrente = ref<any>(null)
const contoRisparmio = ref<any>(null)
const contoBuoni = ref<any>(null)
const disp = ref<any>(null)
const mostraCalcolo = ref(false)
const recenti = ref<any[]>([])
const saldoTotali = ref<Record<string, number> | null>(null)
const saldoCaricato = ref(false)

const categorieSpesa = computed(() =>
  categorie.value.filter((c: any) => c.type === 'spesa' && !c.is_hidden)
    .sort((a: any, b: any) => a.name.localeCompare(b.name)))
const fisse = computed(() => categorieSpesa.value.filter((c: any) => c.fissa))

// "circa": arrotondato alle decine, per non dare un'esattezza che il calcolo non ha
const dispArrotondato = computed(() => (disp.value ? Math.round(disp.value.disponibile / 10) * 10 : 0))

const dataAllineamento = computed<string>(() => contoCorrente.value?.ultimo || oggiStr())
const giorniDaAllineamento = computed(() => {
  const a = new Date(`${dataAllineamento.value}T12:00:00`).getTime()
  return Math.max(0, Math.round((Date.now() - a) / 86400000))
})
const etichettaAllineamento = computed(() =>
  giorniDaAllineamento.value === 0 ? 'oggi' : `il ${formatData(dataAllineamento.value)}`)

const mioNome = computed(() =>
  (members.value.find((m: any) => m.user_id === mioId.value)?.display_name || '').split(' ')[0])
const oggiLungo = new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
const meseNome = new Date().toLocaleDateString('it-IT', { month: 'long' })
const numMese = ref(0)
const nuvola = ref<{ id: string; nome: string; icona: string; size: number }[]>([])

// tessere piccole: cifre arrotondate all'euro (quelle esatte sono nei riallineamenti)
const tessere = computed(() => {
  const t: { l: string; v: string; warn?: boolean }[] = []
  if (contoCorrente.value) t.push({ l: 'Day by day', v: eur0(contoCorrente.value.saldo) })
  if (contoRisparmio.value) t.push({ l: 'Risparmio', v: eur0(contoRisparmio.value.saldo) })
  if (contoBuoni.value) t.push({ l: 'Buoni pasto', v: eur0(contoBuoni.value.saldo) })
  t.push({ l: 'Allineato', v: giorniDaAllineamento.value === 0 ? 'oggi' : `${giorniDaAllineamento.value} gg fa`, warn: giorniDaAllineamento.value > 14 })
  return t.slice(0, t.length > 3 ? 3 : t.length)
})
const saldoTitolo = computed(() => {
  if (!saldoCaricato.value) return 'Calcolo…'
  const me = saldoTotali.value?.[mioId.value] ?? 0
  if (me > 0.01) return `${altroNome.value} ti deve`
  if (me < -0.01) return `Devi a ${altroNome.value}`
  return 'Siete in pari'
})
const saldoCifra = computed(() => {
  const me = saldoTotali.value?.[mioId.value] ?? 0
  return saldoCaricato.value && Math.abs(me) > 0.01 ? eur0(Math.abs(me)) : ''
})

const altroNome = computed(() => members.value.find((m: any) => m.user_id !== mioId.value)?.display_name || 'il partner')
const saldoTesto = computed(() => {
  if (!saldoCaricato.value) return 'Calcolo…'
  const me = saldoTotali.value?.[mioId.value] ?? 0
  if (me > 0.01) return `${altroNome.value} ti deve ${eur2(me)}`
  if (me < -0.01) return `Devi a ${altroNome.value} ${eur2(-me)}`
  return 'Siete in pari'
})

// ---------- caricamento ----------
async function caricaCategorie() {
  if (!household.value) return
  let { data, error } = await supabase.from('categories')
    .select('id, name, icon, type, is_hidden, fissa').eq('household_id', household.value.id)
  if (error) {
    // colonna "fissa" non ancora creata
    ;({ data } = await supabase.from('categories')
      .select('id, name, icon, type, is_hidden').eq('household_id', household.value.id))
  }
  categorie.value = data || []
}

async function caricaTarget() {
  const { data } = await supabase.from('household_members').select('risparmio_mensile')
    .eq('household_id', household.value.id).eq('user_id', mioId.value).maybeSingle()
  risparmioTarget.value = Number(data?.risparmio_mensile) || 0
}

async function caricaContiPagina() {
  contiErrore.value = ''
  try {
    const hid = household.value.id
    const lista = await caricaConti(hid, mioId.value)
    const cor = lista.find(c => c.tipo === 'corrente')
    const ris = lista.find(c => c.tipo === 'risparmio')
    const buo = lista.find(c => c.tipo === 'buoni')
    const [sc, sr, sb] = await Promise.all([
      cor ? saldoConto(cor, mioId.value, hid) : Promise.resolve(null),
      ris ? saldoConto(ris, mioId.value, hid) : Promise.resolve(null),
      buo ? saldoConto(buo, mioId.value, hid) : Promise.resolve(null)
    ])
    contoCorrente.value = cor && sc ? { ...cor, ...sc } : null
    contoRisparmio.value = ris && sr ? { ...ris, ...sr } : null
    contoBuoni.value = buo && sb ? { ...buo, ...sb } : null
  } catch (e: any) {
    contiErrore.value = e?.message || 'errore sconosciuto'
    contoCorrente.value = null
    contoRisparmio.value = null
    contoBuoni.value = null
  }
}

async function caricaDisp() {
  if (!contoCorrente.value) { disp.value = null; return }
  try {
    disp.value = await calcolaDisponibile({
      householdId: household.value.id,
      userId: mioId.value,
      saldoCorrente: contoCorrente.value.saldo,
      contoCorrenteId: contoCorrente.value.id,
      contoRisparmioId: contoRisparmio.value?.id ?? null,
      fisse: fisse.value.map((c: any) => ({ id: c.id, name: c.name })),
      risparmioTarget: risparmioTarget.value
    })
  } catch {
    disp.value = null
  }
}

// spese del mese pagate da te, per categoria: diventano le forme nella tessera grande
async function caricaMese() {
  const oggi = new Date()
  const inizio = new Date(oggi.getFullYear(), oggi.getMonth(), 1).toLocaleDateString('sv-SE')
  const [s, g] = await Promise.all([
    supabase.from('spese').select('importo, categoria_id, pagatore_tipo, chi_paga')
      .eq('household_id', household.value.id).gte('data', inizio),
    supabase.from('guadagni').select('id', { count: 'exact', head: true })
      .eq('household_id', household.value.id).gte('data', inizio)
  ])
  const righe = (s.data || []) as any[]
  numMese.value = righe.length + (g.count || 0)
  const perCat: Record<string, number> = {}
  for (const r of righe) {
    if (r.pagatore_tipo !== 'membro' || r.chi_paga !== mioId.value) continue
    perCat[r.categoria_id] = (perCat[r.categoria_id] || 0) + Number(r.importo)
  }
  const top = Object.entries(perCat).sort((a, b) => b[1] - a[1]).slice(0, 6)
  const max = top[0]?.[1] || 1
  nuvola.value = top.map(([id, v]) => {
    const c = categorie.value.find((x: any) => x.id === id)
    return { id, nome: c?.name || '', icona: c?.icon || '', size: Math.round(36 + 52 * Math.sqrt(v / max)) }
  })
}

async function caricaRecenti() {
  const hid = household.value.id
  const [s, g] = await Promise.all([
    supabase.from('spese').select('id, data, importo, categoria_id, descrizione')
      .eq('household_id', hid).order('data', { ascending: false }).limit(5),
    supabase.from('guadagni').select('id, data, importo, categoria_id, descrizione')
      .eq('household_id', hid).order('data', { ascending: false }).limit(5)
  ])
  const cat = (id: string) => categorie.value.find((c: any) => c.id === id)
  const righe = [
    ...(s.data || []).map((r: any) => ({ ...r, entrata: false, chiave: `s${r.id}` })),
    ...(g.data || []).map((r: any) => ({ ...r, entrata: true, chiave: `g${r.id}` }))
  ].sort((a, b) => b.data.localeCompare(a.data)).slice(0, 5)
  recenti.value = righe.map(r => ({
    chiave: r.chiave,
    data: r.data,
    importo: Number(r.importo),
    entrata: r.entrata,
    icona: cat(r.categoria_id)?.icon || '',
    nomeCat: cat(r.categoria_id)?.name || '',
    titolo: r.descrizione || cat(r.categoria_id)?.name || (r.entrata ? 'Entrata' : 'Spesa')
  }))
}

// il saldo con il partner legge tutte le spese: si carica dopo il primo rendering
async function leggiSpeseTutte(hid: string): Promise<any[]> {
  const righe: any[] = []
  for (let da = 0; ; da += 1000) {
    const { data, error } = await supabase.from('spese')
      .select('id, data, importo, categoria_id, ambito, pagatore_tipo, chi_paga, spesa_per')
      .eq('household_id', hid).order('data', { ascending: false }).order('id').range(da, da + 999)
    if (error || !data) break
    righe.push(...data)
    if (data.length < 1000) break
  }
  return righe
}
async function caricaSaldo() {
  if (members.value.length !== 2) return
  try {
    const spese = await leggiSpeseTutte(household.value.id)
    saldoTotali.value = await calcola(spese, members.value, household.value.id)
  } catch {
    saldoTotali.value = null
  }
  saldoCaricato.value = true
}

onMounted(async () => {
  await loadHousehold()
  const { data: { session } } = await supabase.auth.getSession()
  mioId.value = session?.user?.id || ''

  // le ricorrenze scadute si creano prima dei calcoli: cambiano il saldo
  await genera(household.value.id)

  await Promise.all([caricaCategorie(), caricaTarget(), caricaContiPagina()])
  await Promise.all([caricaDisp(), caricaRecenti(), caricaMese().catch(() => {})])
  pronto.value = true
  caricaSaldo()
})

// ---------- finestre ----------
type Sheet = null | 'iniziale' | 'corrente' | 'risparmio' | 'buoni' | 'sposta' | 'riallinea' | 'fisse'
const sheet = ref<Sheet>(null)
const salvando = ref(false)
const errSheet = ref('')
const fImporto = ref('')
const fRisp = ref('')
const fData = ref(oggiStr())
const fNota = ref('')
const direzione = ref<'versoRisparmio' | 'versoCorrente'>('versoRisparmio')
const contoScelto = ref<TipoConto>('corrente')

function apri(s: Exclude<Sheet, null>) {
  errSheet.value = ''
  fImporto.value = ''
  fRisp.value = ''
  fNota.value = ''
  fData.value = oggiStr()
  direzione.value = 'versoRisparmio'
  contoScelto.value = 'corrente'
  sheet.value = s
}
function chiudi() { sheet.value = null }

async function ricarica() {
  await caricaContiPagina()
  await caricaDisp()
}

const NOMI: Record<TipoConto, string> = { corrente: 'Day by day', risparmio: 'Risparmio', buoni: 'Buoni pasto' }

async function salvaConto(tipo: TipoConto) {
  errSheet.value = ''
  const v = num(fImporto.value)
  if (isNaN(v)) { errSheet.value = 'Importo non valido'; return }
  salvando.value = true
  const { error } = await supabase.from('conti').insert({
    household_id: household.value.id,
    user_id: mioId.value,
    tipo,
    nome: NOMI[tipo],
    saldo_iniziale: v,
    data_saldo: oggiStr()
  })
  salvando.value = false
  if (error) { errSheet.value = error.message; return }
  chiudi()
  await ricarica()
}

// primo accesso: day by day obbligatorio, risparmio facoltativo, in un'unica scrittura
async function salvaIniziale() {
  errSheet.value = ''
  const cor = num(fImporto.value)
  if (isNaN(cor)) { errSheet.value = 'Scrivi il saldo del conto day by day'; return }
  const rispVuoto = fRisp.value.trim() === ''
  const ris = rispVuoto ? null : num(fRisp.value)
  if (ris !== null && isNaN(ris)) { errSheet.value = 'Il saldo del risparmio non è valido'; return }

  const base = { household_id: household.value.id, user_id: mioId.value, data_saldo: oggiStr() }
  const righe: any[] = [{ ...base, tipo: 'corrente', nome: 'Day by day', saldo_iniziale: cor }]
  if (ris !== null) righe.push({ ...base, tipo: 'risparmio', nome: 'Risparmio', saldo_iniziale: ris })

  salvando.value = true
  const { error } = await supabase.from('conti').insert(righe)
  salvando.value = false
  if (error) { errSheet.value = error.message; return }
  chiudi()
  await ricarica()
}

async function sposta() {
  errSheet.value = ''
  const v = num(fImporto.value)
  if (!v || v <= 0) { errSheet.value = 'Importo non valido'; return }
  if (!contoCorrente.value || !contoRisparmio.value) { errSheet.value = 'Servono entrambi i conti'; return }
  const verso = direzione.value === 'versoRisparmio'
  salvando.value = true
  const { error } = await supabase.from('trasferimenti').insert({
    household_id: household.value.id,
    da_conto: verso ? contoCorrente.value.id : contoRisparmio.value.id,
    a_conto: verso ? contoRisparmio.value.id : contoCorrente.value.id,
    importo: v,
    data: fData.value,
    nota: fNota.value.trim() || null
  })
  salvando.value = false
  if (error) { errSheet.value = error.message; return }
  chiudi()
  await ricarica()
}

// i conti tra cui scegliere nel riallineamento
const contiRiallinea = computed(() => {
  const l: { k: TipoConto; l: string }[] = [{ k: 'corrente', l: 'Day by day' }]
  if (contoRisparmio.value) l.push({ k: 'risparmio', l: 'Risparmio' })
  if (contoBuoni.value) l.push({ k: 'buoni', l: 'Buoni' })
  return l
})
const contoDaRiallineare = computed(() =>
  contoScelto.value === 'corrente' ? contoCorrente.value
    : contoScelto.value === 'risparmio' ? contoRisparmio.value
      : contoBuoni.value)
const saldoScelto = computed(() => contoDaRiallineare.value?.saldo ?? 0)
const differenza = computed<number | null>(() => {
  const v = num(fImporto.value)
  return isNaN(v) ? null : Math.round((v - saldoScelto.value) * 100) / 100
})

async function riallinea() {
  errSheet.value = ''
  const conto = contoDaRiallineare.value
  if (!conto || differenza.value === null) { errSheet.value = 'Importo non valido'; return }
  salvando.value = true
  const { error } = await supabase.from('rettifiche').insert({
    conto_id: conto.id,
    importo: differenza.value,
    data: oggiStr(),
    nota: 'Non registrato'
  })
  salvando.value = false
  if (error) { errSheet.value = error.message; return }
  chiudi()
  await ricarica()
}

async function alternaFissa(c: any, ev?: Event) {
  errSheet.value = ''
  const nuovo = !c.fissa
  const { data, error } = await supabase.from('categories')
    .update({ fissa: nuovo }).eq('id', c.id).select('id')
  if (error || !data?.length) {
    // senza il permesso di modifica l'aggiornamento non fallisce: non cambia nessuna riga
    errSheet.value = error?.message || 'Non riesco a salvare: manca il permesso di modificare le categorie.'
    if (ev?.target) (ev.target as HTMLInputElement).checked = !!c.fissa
    return
  }
  c.fissa = nuovo
  await caricaDisp()
}
</script>
