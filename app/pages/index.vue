<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">

    <div v-if="loading || !pronto" class="flex items-center justify-center p-12">
      <div class="font-label text-[11px] uppercase tracking-[0.18em] text-fg-muted">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-3 px-3 pt-4">

      <AppHeader title="Home" />

      <p v-if="contiErrore" class="card p-5 text-[14px] flex items-start gap-2">
        <span class="h-2 w-2 rounded-full bg-danger shrink-0 mt-1.5" />
        <span>Non riesco a leggere i conti: {{ contiErrore }}. Controlla di aver eseguito l'SQL dei conti e dei buoni pasto.</span>
      </p>

      <!-- primo accesso: imposta i conti -->
      <section v-if="!contoCorrente && !contiErrore" class="card p-5 flex flex-col gap-4">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">I tuoi conti</div>
        <p class="text-[15px]">
          Dimmi quanti soldi hai sul conto che usi ogni giorno, e sul conto risparmio se ce l'hai. Da lì l'app tiene
          i saldi aggiornati a ogni spesa e ti dice quanto puoi spendere.
        </p>
        <button type="button" class="btn-primary h-14" @click="apri('iniziale')">Imposta i saldi</button>
      </section>

      <!-- griglia a tessere -->
      <div v-if="contoCorrente" class="grid grid-cols-2 gap-1.5">

        <!-- disponibile: la tessera principale -->
        <section v-if="disp" class="col-span-2" :class="disp.disponibile < 0 ? 'blocco-lilac' : 'blocco-lime'">
          <div class="flex items-start justify-between gap-3">
            <div class="text-[13px] text-fg-muted">{{ disp.disponibile < 0 ? 'Sei sotto di circa' : 'Puoi spendere circa' }}</div>
            <div class="text-[13px] text-fg-muted text-right">fino a fine mese</div>
          </div>
          <div class="cifra text-[64px] mt-6 whitespace-nowrap flex items-center gap-3">
            <span v-if="disp.disponibile < 0" class="h-3 w-3 rounded-full bg-danger shrink-0" />
            {{ eur0(Math.abs(dispArrotondato)) }}
          </div>
          <div class="mt-4 flex items-end justify-between gap-3">
            <p class="text-[13px] text-fg-muted max-w-[60%]">senza contare entrate che non hai ancora incassato</p>
            <button type="button" class="freccia shrink-0" @click="mostraCalcolo = !mostraCalcolo">
              {{ mostraCalcolo ? 'Nascondi' : 'Come si calcola' }}
            </button>
          </div>

        <div v-if="mostraCalcolo" class="mt-3 flex flex-col gap-2 text-[14px]">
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
        </section>

        <!-- day by day -->
        <section class="tessera">
          <div class="text-[13px] text-fg-muted">Day by day</div>
          <div>
            <div class="cifra text-[26px] whitespace-nowrap">{{ eur2(contoCorrente.saldo) }}</div>
            <p class="mt-2 text-[12px] flex items-center gap-1.5" :class="giorniDaAllineamento > 14 ? '' : 'text-fg-muted'">
              <span v-if="giorniDaAllineamento > 14" class="h-2 w-2 rounded-full bg-warning shrink-0" />
              {{ giorniDaAllineamento > 14 ? `Allineato ${giorniDaAllineamento} giorni fa` : `Allineato ${etichettaAllineamento}` }}
            </p>
          </div>
        </section>

        <!-- risparmio -->
        <section v-if="contoRisparmio" class="tessera">
          <div class="text-[13px] text-fg-muted">Risparmio</div>
          <div class="cifra text-[26px] whitespace-nowrap">{{ eur2(contoRisparmio.saldo) }}</div>
        </section>
        <button v-else type="button" class="tessera text-left" @click="apri('risparmio')">
          <div class="text-[13px] text-fg-muted">Risparmio</div>
          <span class="freccia">Aggiungi</span>
        </button>

        <!-- buoni pasto -->
        <section v-if="contoBuoni" class="tessera">
          <div class="text-[13px] text-fg-muted">Buoni pasto</div>
          <div class="cifra text-[26px] whitespace-nowrap">{{ eur2(contoBuoni.saldo) }}</div>
        </section>
        <div v-else class="tessera">
          <div class="text-[13px] text-fg-muted">Conti</div>
          <div class="flex flex-col items-start gap-3">
            <button type="button" class="freccia" @click="apri('riallinea')">Riallinea</button>
            <button type="button" class="freccia" @click="apri('buoni')">Uso i buoni pasto</button>
          </div>
        </div>

        <!-- azione principale: bottone tondo -->
        <button type="button" class="tondo" @click="contoRisparmio ? apri('sposta') : apri('riallinea')">
          {{ contoRisparmio ? 'Sposta soldi' : 'Riallinea' }}
        </button>

        <!-- con i buoni pasto, il riallineamento va sotto -->
        <button v-if="contoBuoni && contoRisparmio" type="button" class="col-span-2 tessera !min-h-0 flex-row items-center"
          @click="apri('riallinea')">
          <span class="text-[13px] text-fg-muted">Il saldo non torna con la banca?</span>
          <span class="freccia">Riallinea</span>
        </button>

        <!-- saldo con il partner -->
        <NuxtLink v-if="members.length === 2" to="/saldo" class="col-span-2 blocco-sage onda flex items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="text-[13px] text-fg-muted">Saldo con {{ altroNome }}</div>
            <div class="font-display text-[24px] leading-tight mt-2 truncate">{{ saldoTesto }}</div>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0"><path d="M9 6l6 6-6 6"/></svg>
        </NuxtLink>
      </div>

      <!-- ultimi movimenti -->
      <section class="card px-5 pt-5 pb-2">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Ultimi movimenti</div>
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
  await Promise.all([caricaDisp(), caricaRecenti()])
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
