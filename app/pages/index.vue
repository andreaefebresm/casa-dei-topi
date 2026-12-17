<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">

    <div v-if="loading || !pronto" class="flex items-center justify-center p-12">
      <div class="font-label text-[11px] uppercase tracking-[0.18em] text-fg-muted">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-3 px-3 pt-4">

      <!-- saluto e profilo -->
      <div class="flex items-center justify-between px-1">
        <div class="text-[17px] text-fg-muted">Ciao, {{ mioNome || 'ciao' }}</div>
        <NuxtLink to="/impostazioni" aria-label="Impostazioni"
          class="h-11 w-11 rounded-full bg-acc-lime text-on-acc flex items-center justify-center font-display text-[18px]">
          {{ (mioNome || '·').charAt(0).toUpperCase() }}
        </NuxtLink>
      </div>

      <!-- titolo grande con il conteggio -->
      <h1 class="font-display text-[58px] leading-[0.92] tracking-[-0.035em] px-1 -mt-1">
        I tuoi<br />conti <span class="text-fg-muted">({{ carte.length }})</span>
      </h1>

      <p v-if="contiErrore" class="card p-5 text-[14px] flex items-start gap-2">
        <span class="h-2 w-2 rounded-full bg-danger shrink-0 mt-1.5" />
        <span>Non riesco a leggere i conti: {{ contiErrore }}. Controlla di aver eseguito l'SQL dei conti e dei buoni pasto.</span>
      </p>

      <!-- primo accesso: imposta i conti -->
      <section v-if="!contoCorrente && !contiErrore" class="blocco-lime flex flex-col gap-4">
        <p class="text-[15px]">
          Dimmi quanti soldi hai sul conto che usi ogni giorno, e sul conto risparmio se ce l'hai. Da lì l'app tiene
          i saldi aggiornati a ogni spesa e ti dice quanto puoi spendere.
        </p>
        <button type="button" class="btn-primary h-14" @click="apri('iniziale')">Imposta i saldi</button>
      </section>

      <!-- card dei conti che scorrono di lato -->
      <div v-if="contoCorrente" class="-mx-3 px-3 flex gap-2 overflow-x-auto snap-x snap-mandatory pb-1 [scrollbar-width:none]">
        <section v-for="c in carte" :key="c.k" :class="c.classe"
          class="snap-start shrink-0 w-[78%] min-h-[248px] flex flex-col !p-4">
          <div class="flex items-start justify-between">
            <span class="h-12 w-12 rounded-full bg-on-acc text-white flex items-center justify-center" aria-hidden="true">
              <svg v-if="c.k === 'corrente'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M15.5 14.5h2"/></svg>
              <svg v-else-if="c.k === 'risparmio'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="13" r="7.5"/><path d="M12 2.5v3M9 13h6"/></svg>
              <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/></svg>
            </span>
            <button type="button" class="h-12 w-12 rounded-full border border-on-acc/60 flex items-center justify-center"
              :aria-label="c.azioneNome" @click="c.azione()">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>
            </button>
          </div>
          <h2 class="font-display text-[36px] leading-[0.95] tracking-[-0.03em] mt-auto pt-6">{{ c.nome }}</h2>
          <div class="mt-4 flex items-center gap-3">
            <span class="rounded-full bg-white/55 px-3.5 py-2 text-[16px] whitespace-nowrap">{{ eur2(c.saldo) }}</span>
            <div v-if="c.barra !== null" class="flex-1 min-w-0">
              <div class="h-1.5 rounded-full bg-on-acc/15 overflow-hidden">
                <div class="h-full rounded-full bg-on-acc" :style="{ width: `${Math.round(c.barra * 100)}%` }" />
              </div>
              <div class="text-[12px] text-fg-muted mt-1.5 truncate">{{ c.nota }}</div>
            </div>
            <div v-else class="text-[12px] text-fg-muted">{{ c.nota }}</div>
          </div>
        </section>
        <button v-if="!contoBuoni" type="button" @click="apri('buoni')"
          class="snap-start shrink-0 w-[40%] rounded-[28px] border-2 border-dashed border-fg/25 flex flex-col items-center justify-center gap-2 text-[14px] text-fg-muted">
          <span class="text-[28px] leading-none">+</span>Buoni pasto
        </button>
      </div>

      <!-- puoi spendere: il numero grande da solo -->
      <section v-if="contoCorrente && disp" class="px-1 pt-4">
        <div class="text-[15px] text-fg-muted">
          {{ disp.disponibile < 0 ? 'Sei sotto di circa' : 'Puoi spendere circa' }}, fino a fine mese
        </div>
        <div class="font-display text-[76px] leading-none tracking-[-0.04em] mt-2 flex items-center gap-3"
          :class="disp.disponibile < 0 ? 'text-danger' : ''">
          {{ eur0(Math.abs(dispArrotondato)) }}
        </div>
        <div class="mt-3 flex items-center justify-between gap-3">
          <p class="text-[13px] text-fg-muted">senza le entrate non ancora incassate</p>
          <button type="button" class="freccia shrink-0" @click="mostraCalcolo = !mostraCalcolo">
            {{ mostraCalcolo ? 'Nascondi' : 'Come si calcola' }}
          </button>
        </div>
        <div v-if="mostraCalcolo" class="card p-5 mt-3">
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

      <!-- nastro dei giorni -->
      <section v-if="contoCorrente" class="pt-4">
        <div class="grid grid-cols-7 gap-0.5" role="group" aria-label="Giorno">
          <button v-for="g in giorni" :key="g.data" type="button" :aria-pressed="giornoScelto === g.data"
            class="py-2.5 rounded-full flex flex-col items-center leading-tight"
            :class="giornoScelto === g.data ? 'bg-primary text-primary-fg' : ''" @click="giornoScelto = g.data">
            <span class="text-[12px]" :class="giornoScelto === g.data ? '' : 'text-fg-muted'">{{ g.sigla }}</span>
            <span class="text-[17px] mt-0.5">{{ g.n }}</span>
            <span class="h-1 w-1 rounded-full mt-1" :class="g.quanti ? (giornoScelto === g.data ? 'bg-primary-fg' : 'bg-fg') : ''" />
          </button>
        </div>

        <div class="flex items-baseline justify-between px-1 mt-4">
          <h2 class="font-display text-[28px] tracking-[-0.02em]">{{ titoloGiorno }}</h2>
          <NuxtLink to="/transazioni" class="freccia">Tutti</NuxtLink>
        </div>

        <p v-if="movGiorno.length === 0" class="px-1 py-6 text-[14px] text-fg-muted">
          Nessun movimento {{ giornoScelto === oggiStr() ? 'oggi' : 'in questo giorno' }}. Aggiungine uno con il +.
        </p>
        <div class="flex flex-col gap-1.5 mt-3">
          <NuxtLink v-for="m in movGiorno" :key="m.chiave" to="/transazioni"
            class="rounded-[24px] bg-surface px-4 py-3.5 flex items-center gap-3">
            <IconaCategoria :nome="m.nomeCat" :emoji="m.icona" :entrata="m.entrata" :size="40" />
            <div class="flex-1 min-w-0">
              <div class="text-[17px] truncate">{{ m.titolo }}</div>
              <div class="text-[13px] text-fg-muted truncate">{{ m.sotto }}</div>
            </div>
            <span v-if="m.chi" class="h-8 w-8 rounded-full bg-surface-muted text-fg text-[13px] flex items-center justify-center shrink-0"
              :aria-label="`Pagato da ${m.chiNome}`">{{ m.chi }}</span>
            <span class="text-[17px] whitespace-nowrap shrink-0">{{ m.entrata ? '+' : '−' }}{{ eur2(m.importo) }}</span>
          </NuxtLink>
        </div>
      </section>

      <!-- saldo con il partner -->
      <NuxtLink v-if="members.length === 2" to="/saldo" class="blocco-lilac flex items-center gap-4 mt-2">
        <div class="flex -space-x-2 shrink-0" aria-hidden="true">
          <span v-for="m in members" :key="m.user_id"
            class="h-11 w-11 rounded-full border-2 border-[rgb(var(--acc-lilac))] bg-on-acc text-white flex items-center justify-center text-[15px]">
            {{ (m.display_name || '·').charAt(0).toUpperCase() }}
          </span>
        </div>
        <div class="flex-1 min-w-0">
          <div class="text-[13px] text-fg-muted">Saldo con {{ altroNome }}</div>
          <div class="font-display text-[22px] leading-tight">{{ saldoTesto }}</div>
        </div>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" class="shrink-0"><path d="M7 17 17 7M9 7h8v8"/></svg>
      </NuxtLink>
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

// card dei conti
const carte = computed(() => {
  const l: any[] = []
  if (contoCorrente.value) l.push({
    k: 'corrente', nome: 'Day by day', classe: 'blocco-lime', saldo: contoCorrente.value.saldo, barra: null,
    nota: giorniDaAllineamento.value > 14 ? `Allineato ${giorniDaAllineamento.value} giorni fa` : `Allineato ${etichettaAllineamento.value}`,
    azioneNome: 'Riallinea', azione: () => apri('riallinea')
  })
  if (contoRisparmio.value) {
    const fatto = disp.value && risparmioTarget.value > 0 ? Math.max(0, risparmioTarget.value - disp.value.risparmioAncora) : 0
    l.push({
      k: 'risparmio', nome: 'Risparmio', classe: 'blocco-sage', saldo: contoRisparmio.value.saldo,
      barra: risparmioTarget.value > 0 ? Math.min(1, fatto / risparmioTarget.value) : null,
      nota: risparmioTarget.value > 0 ? `${eur0(fatto)} di ${eur0(risparmioTarget.value)} questo mese` : 'Nessun obiettivo',
      azioneNome: 'Sposta soldi', azione: () => apri('sposta')
    })
  } else if (contoCorrente.value) {
    l.push({ k: 'risparmio', nome: 'Risparmio', classe: 'blocco-sage', saldo: 0, barra: null, nota: 'Non ancora impostato',
      azioneNome: 'Aggiungi il conto risparmio', azione: () => apri('risparmio') })
  }
  if (contoBuoni.value) l.push({
    k: 'buoni', nome: 'Buoni pasto', classe: 'blocco-sand', saldo: contoBuoni.value.saldo, barra: null, nota: '',
    azioneNome: 'Riallinea', azione: () => apri('riallinea')
  })
  return l
})

// nastro degli ultimi 7 giorni
const settimana = ref<any[]>([])
const giornoScelto = ref(oggiStr())
const SIGLE = ['Do', 'Lu', 'Ma', 'Me', 'Gi', 'Ve', 'Sa']
const giorni = computed(() => Array.from({ length: 7 }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() - 6 + i)
  const data = d.toLocaleDateString('sv-SE')
  return { data, sigla: i === 6 ? 'Oggi' : SIGLE[d.getDay()], n: d.getDate(), quanti: settimana.value.filter(m => m.data === data).length }
}))
const titoloGiorno = computed(() => {
  if (giornoScelto.value === oggiStr()) return 'Oggi'
  return new Date(`${giornoScelto.value}T12:00:00`).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric' })
    .replace(/^./, c => c.toUpperCase())
})
const movGiorno = computed(() => settimana.value.filter(m => m.data === giornoScelto.value))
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

async function caricaSettimana() {
  const hid = household.value.id
  const d = new Date(); d.setDate(d.getDate() - 6)
  const da = d.toLocaleDateString('sv-SE')
  const [s, g] = await Promise.all([
    supabase.from('spese').select('id, data, importo, categoria_id, descrizione, chi_paga, pagatore_tipo, ambito')
      .eq('household_id', hid).gte('data', da),
    supabase.from('guadagni').select('id, data, importo, categoria_id, descrizione, chi_guadagna')
      .eq('household_id', hid).gte('data', da)
  ])
  const cat = (id: string) => categorie.value.find((c: any) => c.id === id)
  const nome = (uid: string) => members.value.find((m: any) => m.user_id === uid)?.display_name || ''
  const righe = [
    ...(s.data || []).map((r: any) => ({ ...r, entrata: false, chiave: `s${r.id}`, chiId: r.pagatore_tipo === 'membro' ? r.chi_paga : '' })),
    ...(g.data || []).map((r: any) => ({ ...r, entrata: true, chiave: `g${r.id}`, chiId: r.chi_guadagna }))
  ]
  settimana.value = righe.map(r => {
    const c = cat(r.categoria_id)
    const ic = iconaCategoria(c?.name, c?.icon, r.entrata)
    const chiNome = nome(r.chiId)
    return {
      chiave: r.chiave, data: r.data, importo: Number(r.importo), entrata: r.entrata,
      icona: c?.icon || '', nomeCat: c?.name || '', tinta: ic.tinta,
      titolo: r.descrizione || c?.name || (r.entrata ? 'Entrata' : 'Spesa'),
      sotto: [r.descrizione ? c?.name : '', !r.entrata && members.value.length > 1 ? (r.ambito === 'privata' ? 'privata' : 'condivisa') : '']
        .filter(Boolean).join(' · ') || (r.entrata ? 'entrata' : 'uscita'),
      chi: members.value.length > 1 && chiNome ? chiNome.charAt(0).toUpperCase() : '',
      chiNome
    }
  })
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
  await Promise.all([caricaDisp(), caricaSettimana()])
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
