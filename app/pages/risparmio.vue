<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">
    <div v-if="!pronto" class="flex items-center justify-center p-12">
      <div class="font-label text-[11px] uppercase tracking-[0.18em] text-fg-muted">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-3 px-3 pt-4">
      <AppHeader title="Risparmio" />

      <p v-if="errore" class="card p-5 text-[14px] flex items-start gap-2">
        <span class="h-2 w-2 rounded-full bg-danger shrink-0 mt-1.5" />{{ errore }}
      </p>

      <!-- senza conti -->
      <section v-if="!contoCor" class="blocco-lime flex flex-col gap-4">
        <p class="text-[15px]">Prima imposta il saldo del conto che usi ogni giorno.</p>
        <NuxtLink to="/" class="btn bg-on-acc text-white h-14">Vai a Io</NuxtLink>
      </section>
      <section v-else-if="!contoRis" class="blocco-sage flex flex-col gap-4">
        <h2 class="titolo text-[32px]">Il conto risparmio</h2>
        <p class="text-[15px]">Quanto c'è adesso sul conto dove metti i risparmi?</p>
        <button type="button" class="btn bg-on-acc text-white h-14" @click="apri('conto')">Imposta il conto risparmio</button>
      </section>

      <template v-else>
        <!-- il numero dell'anno -->
        <section class="px-1 pt-2 pb-2">
          <div class="text-[15px] text-fg-muted">Messo da parte nel {{ anno }}</div>
          <div class="cifra text-[76px] mt-2" :class="messoAnno < 0 ? 'text-danger' : ''">{{ eur0(messoAnno) }}</div>
          <div v-if="entrateAnno > 0 || mediaMesi !== null" class="text-[14px] text-fg-muted mt-3">
            <template v-if="entrateAnno > 0">il {{ Math.round((messoAnno / entrateAnno) * 100) }}% di quello che ti è entrato</template>
            <template v-if="entrateAnno > 0 && mediaMesi !== null"> · </template>
            <template v-if="mediaMesi !== null">media {{ eur0(mediaMesi) }} al mese</template>
          </div>
          <div v-if="fondiAnno > 0" class="text-[14px] text-fg-muted mt-1">di cui {{ eur0(fondiAnno) }} in fondi e polizze</div>
        </section>

        <!-- il gesto -->
        <GestoRisparmio :household-id="household.id" :user-id="mioId" :conto-corrente-id="contoCor.id"
          :conto-risparmio-id="contoRis.id" :imp="imp" :ancora-da-mettere="Math.max(0, target - trasferitoMese)"
          @fatto="ricarica" />

        <!-- questo mese -->
        <section class="card p-5">
          <div class="flex items-center justify-between">
            <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">{{ nomeMese }}</div>
            <button type="button" class="freccia" @click="apri('sposta')">Sposta soldi</button>
          </div>
          <div class="flex items-baseline justify-between gap-3 mt-4">
            <div class="cifra text-[40px]">{{ eur0(trasferitoMese) }}</div>
            <div v-if="target > 0" class="text-[14px] text-fg-muted text-right">di {{ eur0(target) }}<template v-if="imp.pct"> · {{ fmtPct(imp.pct) }}% delle entrate</template></div>
          </div>
          <div v-if="target > 0" class="h-2 rounded-full bg-fg/10 overflow-hidden mt-3">
            <div class="h-full rounded-full bg-fg" :style="{ width: `${Math.min(100, Math.max(0, (trasferitoMese / target) * 100))}%` }" />
          </div>
        </section>

        <!-- conto -->
        <section class="blocco-sage">
          <div class="flex items-center justify-between">
            <div class="font-label text-[12px] uppercase tracking-[0.06em]">Conto risparmio</div>
            <button type="button" class="freccia" @click="apri('correggi')">Correggi saldo</button>
          </div>
          <div class="cifra text-[48px] mt-4">{{ eur0(contoRis.saldo) }}</div>
          <template v-if="tasse > 0">
            <div class="flex h-3.5 rounded-full overflow-hidden gap-[3px] mt-4">
              <i class="block bg-on-acc" :style="{ flex: Math.max(0, tuo) }" />
              <i class="block bg-on-acc/25" :style="{ flex: tasse }" />
            </div>
            <div class="flex justify-between mt-2.5 text-[14px]">
              <span>Tuo <b>{{ eur0(tuo) }}</b></span><span>Delle tasse <b>{{ eur0(tasse) }}</b> · stima</span>
            </div>
          </template>
        </section>


        <!-- tasse -->
        <section v-if="fiscale" class="card p-5 flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Tasse {{ anno }}</div>
            <NuxtLink to="/impostazioni#tasse" class="freccia">{{ imp.profilo ? 'Cambia' : 'Calcola' }}</NuxtLink>
          </div>
          <template v-if="imp.profilo || imp.impostePct > 0">
            <div>
              <div class="text-[15px] text-fg-muted">Sui {{ eur0(imponibileAnno) }} incassati quest'anno<template v-if="chiusa"> con la partita IVA</template> ti servono circa</div>
              <div class="cifra text-[40px] mt-1">{{ eur0(stimaAnno.totale + ivaAnno) }}</div>
            </div>
            <div class="flex flex-col gap-1.5 text-[14px]">
              <div v-if="stimaAnno.contributi > 0" class="flex justify-between"><span class="text-fg-muted">Contributi INPS</span><span>{{ eur0(stimaAnno.contributi) }}</span></div>
              <div class="flex justify-between"><span class="text-fg-muted">{{ imp.profilo?.regime === 'forfettario' ? 'Imposta sostitutiva' : imp.profilo?.regime === 'ordinario' ? 'IRPEF e addizionali' : 'Imposte' }}</span><span>{{ eur0(stimaAnno.imposta) }}</span></div>
              <div v-if="ivaAnno > 0" class="flex justify-between"><span class="text-fg-muted">IVA incassata</span><span>{{ eur0(ivaAnno) }}</span></div>
            </div>
            <div class="border-t border-border pt-3 flex flex-col gap-1.5">
              <div class="flex justify-between items-baseline">
                <span class="text-[15px]">Da tenere da parte adesso</span>
                <span class="cifra text-[24px]">{{ eur0(Math.max(0, fondo.totale)) }}</span>
              </div>
              <p v-if="fondo.pagato > 0" class="text-[13px] text-fg-muted">Tolti {{ eur0(fondo.pagato) }} già pagati in Tasse.</p>
              <p v-if="mancaTasse > 0.5" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />Sul conto risparmio mancano {{ eur0(mancaTasse) }}.</p>
              <p v-else-if="fondo.totale > 0.5" class="text-[14px]">Coperte dal conto risparmio: il resto, {{ eur0(tuo) }}, è tuo.</p>
            </div>
            <p v-if="chiusa" class="text-[13px] text-fg-muted">
              Senza partita IVA dal {{ new Date(chiusa).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) }}: le nuove entrate non hanno tasse da mettere da parte.
              Restano quelle di prima, finché non le paghi. Stima, non consulenza fiscale.
            </p>
            <p v-else class="text-[13px] text-fg-muted">
              Circa il {{ Math.round(imp.impostePct) }}% di ogni incasso senza IVA<template v-if="imp.profilo && imp.profilo.regime !== 'manuale'">. Imposte e contributi del {{ anno }} si pagano a giugno e novembre {{ anno + 1 }}, insieme agli acconti</template>.
              Stima, non consulenza fiscale.
            </p>
          </template>
          <p v-else class="text-[15px]">Dimmi il tuo regime e calcolo io quanto mettere da parte per le tasse.</p>
        </section>

        <!-- obiettivi -->
        <div class="flex items-baseline justify-between px-1 pt-3">
          <h2 class="titolo text-[30px]">Obiettivi <span v-if="obiettivi.length" class="font-sans text-[18px] tracking-normal text-fg-muted">{{ obiettivi.length }}</span></h2>
          <button v-if="obiettiviOk" type="button" class="freccia" @click="apri('nuovo')">Nuovo</button>
        </div>
        <section v-if="obiettiviOk && suggEmergenze" class="blocco-lilac flex flex-col gap-3">
          <div class="font-label text-[12px] uppercase tracking-[0.06em]">Suggerito</div>
          <p class="text-[20px] leading-snug">Un fondo <b>Emergenze</b> da <b>{{ eur0(suggEmergenze.target) }}</b></p>
          <p class="text-[13px] text-fg-muted">
            {{ suggEmergenze.mesi }} mesi delle tue spese, che sono circa {{ eur0(suggEmergenze.alMese) }} al mese<template v-if="suggEmergenze.mesi === 6">: con la partita IVA le entrate non sono regolari, quindi meglio 6 mesi invece di 3</template>.
            <template v-if="suggEmergenze.gia > 0"> Ne hai già {{ eur0(suggEmergenze.gia) }} liberi nel risparmio.</template>
          </p>
          <button type="button" class="btn bg-on-acc text-white h-14" @click="apriSuggerito">Crea l'obiettivo</button>
        </section>
        <p v-if="!obiettiviOk" class="px-1 text-[14px] text-fg-muted">Gli obiettivi arrivano dopo l'aggiornamento del database.</p>
        <p v-else-if="obiettivi.length === 0" class="px-1 text-[14px] text-fg-muted">Nessun obiettivo. Per esempio: Emergenze, Vacanza.</p>
        <div v-else class="-mx-3 px-3 flex gap-2 overflow-x-auto snap-x snap-mandatory pb-1 [scrollbar-width:none]">
          <button v-for="(o, i) in obiettivi" :key="o.id" type="button" :class="i % 2 ? 'blocco-lilac' : 'blocco-sand'"
            class="snap-start shrink-0 w-[78%] min-h-[210px] flex flex-col text-left" @click="apriObiettivo(o)">
            <div class="flex items-start justify-between w-full">
              <span class="h-11 w-11 rounded-full bg-on-acc text-white flex items-center justify-center" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/></svg>
              </span>
              <span v-if="o.coppia" class="rounded-full bg-white/60 px-3 py-1 text-[12px]">con {{ altroNome }}</span>
              <span v-else class="text-[13px] text-fg-muted">solo tuo</span>
            </div>
            <h3 class="titolo text-[34px] mt-auto pt-6">{{ o.nome }}</h3>
            <div class="flex justify-between w-full mt-2.5 text-[14px]">
              <span v-if="o.coppia">{{ Math.round(o.pct * 100) }}% di {{ eur0(o.target) }}</span>
              <span v-else>{{ eur0(o.mio) }} di {{ eur0(o.target) }}</span>
              <span>{{ o.coppia ? `tu ${eur0(o.mio)}` : `${Math.round(o.pct * 100)}%` }}</span>
            </div>
            <div class="h-2 rounded-full bg-on-acc/15 overflow-hidden mt-2 w-full">
              <div class="h-full rounded-full bg-on-acc" :style="{ width: `${Math.min(100, o.pct * 100)}%` }" />
            </div>
            <div v-if="o.quando" class="text-[13px] text-fg-muted mt-2">Al tuo ritmo: {{ o.quando }}</div>
          </button>
        </div>
        <div v-if="obiettiviOk && ideeCoppia.length" class="px-1 flex flex-col gap-2">
          <p class="text-[14px] text-fg-muted">Un obiettivo con {{ altroNome }}? Per esempio:</p>
          <div class="flex flex-wrap gap-2">
            <button v-for="n in ideeCoppia" :key="n" type="button" class="rounded-full bg-surface-muted px-4 py-2.5 text-[14px] font-medium"
              @click="apriIdea(n)">{{ n }}</button>
          </div>
        </div>
        <p v-if="obiettivi.length && nonAssegnati > 0.5" class="px-1 text-[13px] text-fg-muted">
          {{ eur0(nonAssegnati) }} del tuo risparmio non sono in un obiettivo.
        </p>

        <!-- mese per mese -->
        <section class="card p-5">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Messo da parte, mese per mese</div>
          <div class="relative mt-4" style="height: 130px">
            <div class="absolute inset-x-0 border-t border-border" :style="{ top: `${BASE}px` }" />
            <div class="absolute inset-y-0 -inset-x-[2.5px] flex">
              <button v-for="m in mesi" :key="m.k" type="button" class="flex-1 relative rounded-[8px]"
                :aria-label="`${m.nome} ${m.anno}: ${m.senzaDati ? 'nessun dato' : euroSegno(m.v)}`" :aria-pressed="meseScelto === m.k"
                @click="meseScelto = meseScelto === m.k ? null : m.k">
                <i class="absolute inset-x-[2.5px] rounded-[6px] block transition-opacity"
                  :class="[m.v < 0 ? 'bg-warning' : 'bg-fg', meseScelto !== null && meseScelto !== m.k ? 'opacity-30' : '']"
                  :style="m.v >= 0 ? { top: `${BASE - h(m.v)}px`, height: `${Math.max(1, h(m.v))}px` } : { top: `${BASE}px`, height: `${h(m.v)}px` }" />
                <span class="absolute bottom-0 inset-x-0 text-center text-[10px]" :class="meseScelto === m.k ? 'text-fg font-semibold' : 'text-fg-muted'">{{ m.sigla }}</span>
              </button>
            </div>
          </div>
          <div aria-live="polite">
            <div v-if="dettaglioMese" class="border-t border-border mt-4 pt-4">
              <div class="flex items-baseline justify-between gap-3">
                <span class="text-[15px] first-letter:uppercase">{{ dettaglioMese.nome }} {{ dettaglioMese.anno }}</span>
                <span v-if="dettaglioMese.senzaDati" class="text-[14px] text-fg-muted">Nessun dato</span>
                <span v-else class="cifra text-[28px]">{{ euroSegno(dettaglioMese.v) }}</span>
              </div>
              <div v-if="dettaglioMese.righe.length > 1" class="flex flex-col gap-1.5 text-[14px] mt-3">
                <div v-for="r in dettaglioMese.righe" :key="r.nome" class="flex justify-between">
                  <span class="text-fg-muted">{{ r.nome }}</span><span>{{ euroSegno(r.v) }}</span>
                </div>
              </div>
            </div>
          </div>
          <p v-if="mesi.some(m => m.v < 0)" class="text-[13px] text-fg-muted mt-3">In arancione i mesi in cui hai prelevato.</p>
        </section>

        <!-- obiettivo -->
        <section class="card p-5 flex items-center justify-between gap-3">
          <div>
            <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Il tuo obiettivo</div>
            <div class="text-[16px] mt-1.5">{{ testoObiettivo }}</div>
            <div v-if="suggPct && suggPct.pct !== imp.pct" class="text-[13px] text-fg-muted mt-1">Suggerito: {{ suggPct.pct }}% di ogni entrata</div>
          </div>
          <button type="button" class="freccia shrink-0" @click="apri('obiettivo')">Cambia</button>
        </section>
      </template>
    </div>

    <!-- imposta il conto risparmio -->
    <BottomSheet :open="sheet === 'conto'" title="Conto risparmio" @close="chiudi">
      <label for="ri-saldo" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Saldo di oggi (€)</label>
      <input id="ri-saldo" v-model="fImporto" type="text" inputmode="decimal" placeholder="0,00" class="field" />
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-4" @click="creaConto">{{ salvando ? 'Salvo…' : 'Salva' }}</button>
    </BottomSheet>

    <!-- sposta soldi -->
    <BottomSheet :open="sheet === 'sposta'" title="Sposta soldi" @close="chiudi">
      <div class="grid grid-cols-1 gap-2 mb-4" role="group" aria-label="Direzione">
        <button type="button" :aria-pressed="versoRisparmio" :class="versoRisparmio ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
          class="rounded-full py-3 text-[14px] font-medium" @click="versoRisparmio = true">Day by day → Risparmio</button>
        <button type="button" :aria-pressed="!versoRisparmio" :class="!versoRisparmio ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
          class="rounded-full py-3 text-[14px] font-medium" @click="versoRisparmio = false">Risparmio → Day by day</button>
      </div>
      <label for="ri-imp" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Importo (€)</label>
      <input id="ri-imp" v-model="fImporto" type="text" inputmode="decimal" placeholder="0,00" class="field" />
      <label for="ri-data" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mt-4 mb-2">Data</label>
      <input id="ri-data" v-model="fData" type="date" class="field" />
      <label for="ri-nota" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mt-4 mb-2">Nota</label>
      <input id="ri-nota" v-model="fNota" type="text" placeholder="facoltativa" class="field" />
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-4" @click="sposta">{{ salvando ? 'Salvo…' : 'Sposta' }}</button>
    </BottomSheet>

    <!-- correggi saldo -->
    <BottomSheet :open="sheet === 'correggi'" title="Correggi saldo" @close="chiudi">
      <label for="ri-reale" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Saldo in banca oggi (€)</label>
      <input id="ri-reale" v-model="fImporto" type="text" inputmode="decimal" placeholder="0,00" class="field" />
      <p v-if="differenza !== null" class="mt-3 text-[14px]">
        Nell'app: {{ eur2(contoRis?.saldo ?? 0) }} ·
        <span v-if="Math.abs(differenza) < 0.005">nessuna differenza</span>
        <span v-else>differenza {{ differenza > 0 ? '+' : '−' }}{{ eur2(Math.abs(differenza)) }}</span>
      </p>
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando || differenza === null" class="btn-primary h-14 w-full mt-4" @click="correggi">{{ salvando ? 'Salvo…' : 'Correggi' }}</button>
    </BottomSheet>

    <!-- obiettivo mensile -->
    <BottomSheet :open="sheet === 'obiettivo'" title="Il tuo obiettivo" @close="chiudi">
      <div class="grid grid-cols-2 gap-2 mb-4" role="group" aria-label="Tipo di obiettivo">
        <button type="button" :aria-pressed="fInPct" :class="fInPct ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
          class="rounded-full py-3 text-[14px] font-medium" @click="fInPct = true">% delle entrate</button>
        <button type="button" :aria-pressed="!fInPct" :class="!fInPct ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
          class="rounded-full py-3 text-[14px] font-medium" @click="fInPct = false">€ al mese</button>
      </div>
      <label for="ri-ob" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">{{ fInPct ? 'Percentuale' : 'Euro al mese' }}</label>
      <input id="ri-ob" v-model="fImporto" type="text" inputmode="decimal" :placeholder="fInPct ? 'es. 15' : 'es. 300'" class="field" />
      <p v-if="proiezione" class="mt-3 text-[14px] text-fg-muted">{{ proiezione }}</p>
      <div v-if="suggPct" class="mt-4 rounded-[20px] bg-surface-muted p-4 text-[14px] flex flex-col gap-2">
        <p v-if="suggPct.margine > 0">
          Negli ultimi {{ suggPct.mesi === 1 ? 'mese' : `${suggPct.mesi} mesi` }}, tolte spese e tasse, ti sono rimasti in media
          <b>{{ eur0(suggPct.margine) }}</b> al mese, il {{ suggPct.quota }}% di quello che ti è entrato.
          Ti suggerisco il <b>{{ suggPct.pct }}%</b>: circa {{ eur0(suggPct.alMese) }} al mese, lasciando un margine per i mesi più cari.
        </p>
        <p v-else>Negli ultimi mesi le spese e le tasse hanno superato le entrate. Ti suggerisco di cominciare dal <b>{{ suggPct.pct }}%</b>.</p>
        <button type="button" class="freccia self-start" @click="fInPct = true; fImporto = String(suggPct.pct)">Usa {{ suggPct.pct }}%</button>
      </div>
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-4" @click="salvaObiettivo">{{ salvando ? 'Salvo…' : 'Salva' }}</button>
    </BottomSheet>

    <!-- nuovo obiettivo -->
    <BottomSheet :open="sheet === 'nuovo'" title="Nuovo obiettivo" @close="chiudi">
      <label for="ri-nome" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Nome</label>
      <input id="ri-nome" v-model="fNota" type="text" placeholder="es. Emergenze" class="field" />
      <label for="ri-target" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mt-4 mb-2">Cifra da raggiungere (€)</label>
      <input id="ri-target" v-model="fImporto" type="text" inputmode="decimal" placeholder="es. 3.000" class="field" />
      <div v-if="members.length === 2" class="grid grid-cols-2 gap-2 mt-4" role="group" aria-label="Di chi è">
        <button type="button" :aria-pressed="!fCoppia" :class="!fCoppia ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
          class="rounded-full py-3 text-[14px] font-medium" @click="fCoppia = false">Solo mio</button>
        <button type="button" :aria-pressed="fCoppia" :class="fCoppia ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
          class="rounded-full py-3 text-[14px] font-medium truncate px-2" @click="fCoppia = true">Con {{ altroNome }}</button>
      </div>
      <p v-if="fCoppia" class="mt-3 text-[13px] text-fg-muted">{{ altroNome }} vedrà l'obiettivo e la percentuale, non quanto ci metti tu.</p>
      <p v-if="ritmoNuovo" class="mt-3 text-[14px]">{{ ritmoNuovo }}</p>
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-4" @click="creaObiettivo">{{ salvando ? 'Salvo…' : 'Crea' }}</button>
    </BottomSheet>

    <!-- un obiettivo -->
    <BottomSheet :open="sheet === 'quota'" :title="scelto?.nome || 'Obiettivo'" @close="chiudi">
      <label for="ri-quota" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Quanto ci hai messo tu (€)</label>
      <input id="ri-quota" v-model="fImporto" type="text" inputmode="decimal" placeholder="0" class="field" />
      <p v-if="nonAssegnati > 0.5" class="mt-2 text-[13px] text-fg-muted">Liberi nel risparmio: {{ eur0(nonAssegnati) }}</p>
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-4" @click="salvaQuota">{{ salvando ? 'Salvo…' : 'Salva' }}</button>
      <button v-if="!confermaElimina" type="button" class="w-full text-[14px] text-fg-muted underline underline-offset-4 py-4" @click="confermaElimina = true">Elimina obiettivo</button>
      <button v-else type="button" class="btn-secondary w-full mt-3" @click="eliminaObiettivo">Conferma: elimina{{ scelto?.coppia ? ' per tutti e due' : '' }}</button>
    </BottomSheet>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient() as any
const { household, members, loadHousehold } = useHousehold()
const { caricaConti, saldoConto } = useConti()
const { percentualeAllaData } = useSaldo()
const { leggiImpostazioni, targetMese } = useRisparmio()
import { stimaTasse, attivaOggi, chiusaIl, inPeriodo } from '~/utils/stimaTasse'

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']
const pad = (n: number) => String(n).padStart(2, '0')
const chiave = (d: string) => Number(d.slice(0, 4)) * 12 + Number(d.slice(5, 7)) - 1
const oggiStr = () => new Date().toLocaleDateString('sv-SE')
const eur0 = (n: number) => `${n < 0 ? '−' : ''}€${Math.round(Math.abs(n)).toLocaleString('it-IT')}`
const eur2 = (n: number) => `€${formattaImporto(n)}`
const fmtPct = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',')

const pronto = ref(false)
const errore = ref('')
const mioId = ref('')
const contoCor = ref<any>(null)
const contoRis = ref<any>(null)
const imp = ref<ImpostazioniRisparmio>({ pct: null, mensile: null, impostePct: 0, profilo: null })
const entrate = ref<any[]>([])
const tassePagate = ref(0)
const trasf = ref<any[]>([])
const fondiVers = ref<any[]>([]) // versamenti in fondi e polizze (spese con ruolo risparmio)
const catEntrate = ref<any[]>([])
const fondiAnno = computed(() => fondiVers.value.filter((f: any) => f.data.startsWith(String(anno))).reduce((a: number, f: any) => a + Number(f.importo), 0))
const obiettiviRaw = ref<any[]>([])
const quote = ref<any[]>([])
const obiettiviOk = ref(true)
const mieSpese = ref<number[]>([]) // le mie spese degli ultimi 3 mesi completi, per mese (dal più vecchio)

const adesso = new Date()
const anno = adesso.getFullYear()
const cur = anno * 12 + adesso.getMonth()
const nomeMese = MESI[adesso.getMonth()]!.replace(/^./, c => c.toUpperCase())
const altroNome = computed(() => members.value.find((m: any) => m.user_id !== mioId.value)?.display_name || 'il partner')

// netto verso il risparmio di un trasferimento (+ versato, − prelevato)
const netto = (t: any) => (t.a_conto === contoRis.value?.id ? 1 : -1) * Number(t.importo)
const perMese = computed(() => {
  const m = new Map<number, number>()
  for (const t of trasf.value) m.set(chiave(t.data), (m.get(chiave(t.data)) ?? 0) + netto(t))
  for (const f of fondiVers.value) m.set(chiave(f.data), (m.get(chiave(f.data)) ?? 0) + Number(f.importo))
  return m
})
const nettoEntrata = (g: any) => Number(g.importo) - (Number(g.iva) || 0)
const messoAnno = computed(() => [...perMese.value].filter(([k]) => Math.floor(k / 12) === anno).reduce((a, [, v]) => a + v, 0))
const entrateAnno = computed(() => entrate.value.filter(g => g.data.startsWith(String(anno))).reduce((a, g) => a + nettoEntrata(g), 0))
const entrateMese = computed(() => entrate.value.filter(g => chiave(g.data) === cur).reduce((a, g) => a + nettoEntrata(g), 0))
const trasferitoMese = computed(() => perMese.value.get(cur) ?? 0)
const target = computed(() => targetMese(imp.value, entrateMese.value))
// media degli ultimi 3 mesi completi (da quando esiste il conto)
const mediaMesi = computed<number | null>(() => {
  if (!contoRis.value) return null
  const primo = chiave(contoRis.value.data_saldo)
  const da = Math.max(primo + 1, cur - 3)
  const n = cur - da
  if (n < 1) return null
  let s = 0
  for (let k = da; k < cur; k++) s += perMese.value.get(k) ?? 0
  return s / n
})

// tasse: IVA incassata + imposte stimate − tasse già pagate (solo con la partita IVA, solo entrate da lavoro)
const entrateLavoro = computed(() => entrateDaLavoro(entrate.value, catEntrate.value))
const fiscale = computed(() => imp.value.profilo?.regime === 'nessuna' ? false : imp.value.profilo
  ? attivaOggi(imp.value.profilo) || calcolaFondo(entrateLavoro.value, imp.value, tassePagate.value).totale > 0.5
  : imp.value.impostePct > 0 || entrateLavoro.value.some(g => Number(g.iva) > 0))
const chiusa = computed(() => imp.value.profilo ? chiusaIl(imp.value.profilo) : null)
// entrate dell'anno su cui si pagano imposte (con la partita IVA aperta)
const imponibileAnno = computed(() => entrateLavoro.value
  .filter(g => g.data.startsWith(String(anno)) && (!imp.value.profilo || inPeriodo(imp.value.profilo, g.data)))
  .reduce((a, g) => a + nettoEntrata(g), 0))
const fondo = computed(() => calcolaFondo(entrateLavoro.value, imp.value, tassePagate.value))
const tasse = computed(() => {
  if (!fiscale.value || !contoRis.value) return 0
  return Math.max(0, Math.min(fondo.value.totale, contoRis.value.saldo))
})
// quanto manca sul conto risparmio per coprire il fondo tasse
const mancaTasse = computed(() => Math.max(0, fondo.value.totale - (contoRis.value?.saldo ?? 0)))
// stima sull'anno in corso: quello che dovrai sugli incassi fin qui
const ivaAnno = computed(() => entrateLavoro.value.filter(g => g.data.startsWith(String(anno))).reduce((a, g) => a + (Number(g.iva) || 0), 0))
const stimaAnno = computed(() => imp.value.profilo
  ? stimaTasse(imponibileAnno.value, imp.value.profilo)
  : { contributi: 0, imposta: imponibileAnno.value * imp.value.impostePct / 100, totale: imponibileAnno.value * imp.value.impostePct / 100 })
const tuo = computed(() => (contoRis.value?.saldo ?? 0) - tasse.value)

const obiettivi = computed(() => obiettiviRaw.value.map((o: any) => {
  const q = quote.value.filter((x: any) => x.obiettivo_id === o.id)
  const mio = Number(q.find((x: any) => x.user_id === mioId.value)?.importo) || 0
  const tot = q.reduce((a: number, x: any) => a + Number(x.importo), 0)
  const t = Number(o.target)
  const coppia = o.user_id === null
  let quando = ''
  if (!coppia && mediaMesi.value && mediaMesi.value > 0 && tot < t) {
    const k = cur + Math.ceil((t - tot) / mediaMesi.value)
    quando = `completo a ${MESI[k % 12]}${Math.floor(k / 12) !== anno ? ` ${Math.floor(k / 12)}` : ''}`
  }
  return { id: o.id, nome: o.nome, target: t, coppia, mio, pct: t > 0 ? tot / t : 0, quando }
}))
// ---------- suggerimenti ----------
// mesi completi con spese (al massimo 3)
const mesiSpese = computed(() => mieSpese.value.filter(v => v > 0).length)
const spesaMese = computed(() => mesiSpese.value ? mieSpese.value.reduce((a, v) => a + v, 0) / mesiSpese.value : 0)
// fondo emergenze: 3 mesi di spese, 6 con la partita IVA; solo se non c'è già un obiettivo simile
const suggEmergenze = computed(() => {
  if (spesaMese.value < 50) return null
  if (obiettiviRaw.value.some((o: any) => /emergen|imprevist|cuscinetto/i.test(o.nome))) return null
  const mesi = fiscale.value ? 6 : 3
  const target = Math.ceil((spesaMese.value * mesi) / 500) * 500
  return { mesi, alMese: spesaMese.value, target, gia: Math.max(0, nonAssegnatiBase.value) }
})
// percentuale: tre quarti di quello che ti resta di solito, arrotondato a 5, tra 5% e 30%
const suggPct = computed(() => {
  const n = mesiSpese.value
  if (!n) return null
  let ent = 0
  for (let k = cur - n; k < cur; k++) ent += entrate.value.filter(g => chiave(g.data) === k).reduce((a, g) => a + nettoEntrata(g), 0)
  ent /= n
  if (ent <= 0) return null
  const dopoTasse = ent * (1 - imp.value.impostePct / 100)
  const margine = dopoTasse - spesaMese.value
  const quota = Math.round((margine / ent) * 100)
  const pct = Math.min(30, Math.max(5, Math.floor((quota * 0.75) / 5) * 5))
  return { mesi: n, margine, quota, pct, alMese: ent * pct / 100 }
})
// idee di obiettivi di coppia, finché non ce n'è nessuno
const IDEE = ['Vacanza', 'Casa', 'Auto', 'Regali', 'Matrimonio']
const ideeCoppia = computed(() => members.value.length === 2 && !obiettiviRaw.value.some((o: any) => o.user_id === null)
  ? IDEE.filter(n => !obiettiviRaw.value.some((o: any) => o.nome.trim().toLowerCase() === n.toLowerCase()))
  : [])
function apriIdea(nome: string) {
  apri('nuovo')
  fNota.value = nome
  fCoppia.value = true
}
// mentre crei un obiettivo: quanto serve al mese per arrivarci in un anno
const ritmoNuovo = computed(() => {
  if (sheet.value !== 'nuovo') return ''
  const t = leggiImporto(fImporto.value)
  if (isNaN(t) || t <= 0) return ''
  const alMese = t / 12
  if (fCoppia.value) return `Per arrivarci in un anno: ${eur0(alMese)} al mese insieme, circa ${eur0(alMese / 2)} a testa.`
  const ritmo = mediaMesi.value && mediaMesi.value > 0
    ? ` Oggi metti da parte in media ${eur0(mediaMesi.value)} al mese in tutto.` : ''
  return `Per arrivarci in un anno: ${eur0(alMese)} al mese.${ritmo}`
})
function apriSuggerito() {
  if (!suggEmergenze.value) return
  apri('nuovo')
  fNota.value = 'Emergenze'
  fImporto.value = String(suggEmergenze.value.target)
}
const nonAssegnatiBase = computed(() => tuo.value - obiettivi.value.reduce((a, o) => a + o.mio, 0))
const nonAssegnati = computed(() => tuo.value - obiettivi.value.reduce((a, o) => a + o.mio, 0))

// ultimi 12 mesi
const BASE = 80
const mesi = computed(() => Array.from({ length: 12 }, (_, i) => {
  const k = cur - 11 + i
  return {
    k, v: perMese.value.get(k) ?? 0, sigla: MESI[k % 12]!.charAt(0), nome: MESI[k % 12]!, anno: Math.floor(k / 12),
    // prima del saldo iniziale i trasferimenti non si conoscono: non è uno zero
    senzaDati: !perMese.value.has(k) && !!contoRis.value && k < chiave(contoRis.value.data_saldo)
  }
}))
const euroSegno = (n: number) => `${n < 0 ? '−' : ''}${eur2(Math.abs(n))}`
// il mese toccato nel grafico, con quello che lo compone
const meseScelto = ref<number | null>(null)
const dettaglioMese = computed(() => {
  const m = mesi.value.find(x => x.k === meseScelto.value)
  if (!m) return null
  const delMese = trasf.value.filter(t => chiave(t.data) === m.k).map(netto)
  const righe = [
    { nome: 'Versati nel risparmio', v: delMese.filter(v => v > 0).reduce((a, v) => a + v, 0) },
    { nome: 'Prelevati', v: delMese.filter(v => v < 0).reduce((a, v) => a + v, 0) },
    { nome: 'Fondi e polizze', v: fondiVers.value.filter(f => chiave(f.data) === m.k).reduce((a, f) => a + Number(f.importo), 0) }
  ].filter(r => r.v !== 0)
  return { ...m, righe }
})
const massimo = computed(() => Math.max(1, ...mesi.value.map(m => Math.abs(m.v))))
// stessa scala sopra e sotto lo zero; sotto c'è meno spazio, quindi si taglia a 32px
const h = (v: number) => Math.min(v < 0 ? 32 : BASE, (Math.abs(v) / massimo.value) * BASE)

const testoObiettivo = computed(() =>
  imp.value.pct ? `${fmtPct(imp.value.pct)}% di ogni entrata`
    : imp.value.mensile ? `${eur0(imp.value.mensile)} al mese` : 'Non ancora scelto')

// ---------- caricamento ----------
async function leggi(costruisci: (da: number, a: number) => any): Promise<any[]> {
  const righe: any[] = []
  for (let da = 0; ; da += 1000) {
    const { data, error } = await costruisci(da, da + 999)
    if (error) throw error
    if (!data) break
    righe.push(...data)
    if (data.length < 1000) break
  }
  return righe
}

async function carica() {
  errore.value = ''
  const hid = household.value.id
  try {
    const lista = await caricaConti(hid, mioId.value)
    const cor = lista.find(c => c.tipo === 'corrente')
    const ris = lista.find(c => c.tipo === 'risparmio')
    contoCor.value = cor ?? null
    contoRis.value = ris ? { ...ris, ...(await saldoConto(ris, mioId.value, hid)) } : null
  } catch (e: any) {
    errore.value = `Non riesco a leggere i conti: ${e?.message || 'errore'}`
    return
  }
  imp.value = await leggiImpostazioni(hid, mioId.value)

  const [g, cats] = await Promise.all([
    leggi((x, y) => supabase.from('guadagni').select('id, importo, iva, data, conto_id, categoria_id')
      .eq('household_id', hid).eq('chi_guadagna', mioId.value).order('id').range(x, y)).catch(() => []),
    supabase.from('categories').select('*').eq('household_id', hid)
  ])
  catEntrate.value = (cats.data || []).filter((c: any) => c.type === 'guadagno')
  entrate.value = g.filter((r: any) => !r.conto_id)
  const catSpesa = (cats.data || []).filter((c: any) => c.type === 'spesa')
  const idsTasse = [...idsConRuolo(catSpesa, 'tasse')]
  const idsFondi = [...idsConRuolo(catSpesa, 'risparmio')]
  tassePagate.value = 0
  fondiVers.value = []
  if (idsTasse.length || idsFondi.length) {
    const s = await leggi((x, y) => supabase.from('spese').select('id, importo, data, categoria_id')
      .eq('household_id', hid).eq('pagatore_tipo', 'membro').eq('chi_paga', mioId.value)
      .in('categoria_id', [...idsTasse, ...idsFondi]).order('id').range(x, y)).catch(() => [])
    tassePagate.value = s.filter((r: any) => idsTasse.includes(r.categoria_id)).reduce((a: number, r: any) => a + Number(r.importo), 0)
    fondiVers.value = s.filter((r: any) => idsFondi.includes(r.categoria_id))
  }

  await caricaMieSpese(hid, cats.data || [])
  if (contoRis.value) {
    const id = contoRis.value.id
    trasf.value = await leggi((x, y) => supabase.from('trasferimenti').select('id, da_conto, a_conto, importo, data')
      .or(`da_conto.eq.${id},a_conto.eq.${id}`).gt('data', contoRis.value.data_saldo).order('id').range(x, y)).catch(() => [])
  }

  const ob = await supabase.from('obiettivi').select('id, nome, target, user_id').eq('household_id', hid).order('created_at')
  if (ob.error) { obiettiviOk.value = false; obiettiviRaw.value = []; quote.value = []; return }
  obiettiviOk.value = true
  obiettiviRaw.value = ob.data || []
  const ids = obiettiviRaw.value.map((o: any) => o.id)
  quote.value = ids.length
    ? ((await supabase.from('obiettivi_quote').select('obiettivo_id, user_id, importo').in('obiettivo_id', ids)).data || [])
    : []
}

// quanto spendo io al mese: le mie spese private + la mia quota delle condivise (senza Tasse e Risparmi)
async function caricaMieSpese(hid: string, cats: any[]) {
  const fuori = new Set(cats.filter((c: any) => ['tasse', 'risparmio'].includes(ruoloCategoria(c) || '')).map((c: any) => c.id))
  const pad2 = (k: number) => `${Math.floor(k / 12)}-${pad(k % 12 + 1)}-01`
  try {
    const [righe, perc] = await Promise.all([
      leggi((x, y) => supabase.from('spese').select('id, importo, data, ambito, spesa_per, chi_paga, pagatore_tipo, categoria_id')
        .eq('household_id', hid).gte('data', pad2(cur - 3)).lt('data', pad2(cur)).order('id').range(x, y)),
      supabase.from('divisione_percentuali').select('user_id, categoria_id, percentuale, decorrenza').eq('household_id', hid)
    ])
    const per = [0, 0, 0]
    for (const r of righe) {
      if (fuori.has(r.categoria_id)) continue
      const i = chiave(r.data) - (cur - 3)
      if (i < 0 || i > 2) continue
      const v = Number(r.importo)
      if (r.ambito === 'condivisa') {
        const p = members.value.length < 2 ? 100 : percentualeAllaData(perc.data || [], mioId.value, r.categoria_id, r.data)
        per[i]! += v * p / 100
      } else if (r.spesa_per === mioId.value || ((!r.spesa_per || r.spesa_per === 'comune') && r.chi_paga === mioId.value)) {
        per[i]! += v
      }
    }
    mieSpese.value = per
  } catch { mieSpese.value = [] }
}
async function ricarica() { await carica() }

onMounted(async () => {
  await loadHousehold()
  const { data: { session } } = await supabase.auth.getSession()
  mioId.value = session?.user?.id || ''
  if (household.value) await carica()
  pronto.value = true
})

// ---------- finestre ----------
type Sheet = null | 'conto' | 'sposta' | 'correggi' | 'obiettivo' | 'nuovo' | 'quota'
const sheet = ref<Sheet>(null)
const salvando = ref(false)
const errSheet = ref('')
const fImporto = ref('')
const fData = ref(oggiStr())
const fNota = ref('')
const versoRisparmio = ref(true)
const fInPct = ref(true)
const fCoppia = ref(false)
const scelto = ref<any>(null)
const confermaElimina = ref(false)

function apri(s: Exclude<Sheet, null>) {
  errSheet.value = ''
  fImporto.value = ''
  fNota.value = ''
  fData.value = oggiStr()
  versoRisparmio.value = true
  fCoppia.value = false
  confermaElimina.value = false
  if (s === 'obiettivo') {
    fInPct.value = imp.value.pct !== null || imp.value.mensile === null
    const v = fInPct.value ? imp.value.pct : imp.value.mensile
    fImporto.value = v !== null && v !== undefined ? String(v).replace('.', ',') : ''
  }
  sheet.value = s
}
function chiudi() { sheet.value = null }
function apriObiettivo(o: any) {
  apri('quota')
  scelto.value = o
  fImporto.value = o.mio ? String(o.mio).replace('.', ',') : ''
}

const differenza = computed<number | null>(() => {
  const v = leggiImporto(fImporto.value, true)
  return isNaN(v) || !contoRis.value ? null : Math.round((v - contoRis.value.saldo) * 100) / 100
})

// stima mostrata mentre scegli l'obiettivo
const proiezione = computed(() => {
  const v = leggiImporto(fImporto.value)
  if (isNaN(v) || v <= 0) return ''
  const mediaEntrate = (() => {
    let s = 0
    for (let k = cur - 3; k < cur; k++) s += entrate.value.filter(g => chiave(g.data) === k).reduce((a, g) => a + nettoEntrata(g), 0)
    return s / 3
  })()
  const alMese = fInPct.value ? mediaEntrate * v / 100 : v
  if (alMese <= 0) return ''
  return `Circa ${eur0(alMese)} al mese, ${eur0(alMese * 12)} in un anno.`
})

async function creaConto() {
  errSheet.value = ''
  const v = leggiImporto(fImporto.value, true)
  if (isNaN(v)) { errSheet.value = 'Importo non valido'; return }
  salvando.value = true
  const { error } = await supabase.from('conti').insert({
    household_id: household.value.id, user_id: mioId.value, tipo: 'risparmio', nome: 'Risparmio',
    saldo_iniziale: v, data_saldo: oggiStr()
  })
  salvando.value = false
  if (error) { errSheet.value = error.message; return }
  chiudi()
  await carica()
}

async function sposta() {
  errSheet.value = ''
  const v = leggiImporto(fImporto.value)
  if (isNaN(v) || v <= 0) { errSheet.value = 'Importo non valido'; return }
  salvando.value = true
  const { error } = await supabase.from('trasferimenti').insert({
    household_id: household.value.id,
    da_conto: versoRisparmio.value ? contoCor.value.id : contoRis.value.id,
    a_conto: versoRisparmio.value ? contoRis.value.id : contoCor.value.id,
    importo: v, data: fData.value, nota: fNota.value.trim() || null
  })
  salvando.value = false
  if (error) { errSheet.value = error.message; return }
  chiudi()
  await carica()
}

async function correggi() {
  if (differenza.value === null) return
  salvando.value = true
  const { error } = await supabase.from('rettifiche').insert({
    conto_id: contoRis.value.id, importo: differenza.value, data: oggiStr(), nota: 'Non registrato'
  })
  salvando.value = false
  if (error) { errSheet.value = error.message; return }
  chiudi()
  await carica()
}

async function salvaObiettivo() {
  errSheet.value = ''
  const v = fImporto.value.trim() === '' ? null : leggiImporto(fImporto.value)
  if (v !== null && (isNaN(v) || v < 0 || (fInPct.value && v > 100))) { errSheet.value = 'Valore non valido'; return }
  salvando.value = true
  const campi = fInPct.value ? { risparmio_pct: v, risparmio_mensile: null } : { risparmio_pct: null, risparmio_mensile: v }
  let { data, error } = await supabase.from('household_members').update(campi)
    .eq('household_id', household.value.id).eq('user_id', mioId.value).select('user_id')
  if (error && fInPct.value) {
    salvando.value = false
    errSheet.value = 'La percentuale arriva dopo l\'aggiornamento del database. Per ora usa € al mese.'
    return
  }
  if (error && !fInPct.value) {
    // colonna risparmio_pct assente: si salva solo l'importo
    ;({ data, error } = await supabase.from('household_members').update({ risparmio_mensile: v })
      .eq('household_id', household.value.id).eq('user_id', mioId.value).select('user_id'))
  }
  salvando.value = false
  if (error || !data?.length) { errSheet.value = error?.message || 'Non sono riuscita a salvare'; return }
  chiudi()
  imp.value = await leggiImpostazioni(household.value.id, mioId.value)
}

async function creaObiettivo() {
  errSheet.value = ''
  const t = leggiImporto(fImporto.value)
  if (!fNota.value.trim()) { errSheet.value = 'Scrivi un nome'; return }
  if (isNaN(t) || t <= 0) { errSheet.value = 'Cifra non valida'; return }
  salvando.value = true
  const { error } = await supabase.from('obiettivi').insert({
    household_id: household.value.id, user_id: fCoppia.value ? null : mioId.value, nome: fNota.value.trim(), target: t
  })
  salvando.value = false
  if (error) { errSheet.value = error.message; return }
  chiudi()
  await carica()
}

async function salvaQuota() {
  errSheet.value = ''
  const v = fImporto.value.trim() === '' ? 0 : leggiImporto(fImporto.value)
  if (isNaN(v) || v < 0) { errSheet.value = 'Importo non valido'; return }
  salvando.value = true
  const { error } = await supabase.from('obiettivi_quote').upsert({
    obiettivo_id: scelto.value.id, user_id: mioId.value, importo: v, aggiornato: new Date().toISOString()
  })
  salvando.value = false
  if (error) { errSheet.value = error.message; return }
  chiudi()
  await carica()
}

async function eliminaObiettivo() {
  const { error } = await supabase.from('obiettivi').delete().eq('id', scelto.value.id)
  if (error) { errSheet.value = error.message; return }
  chiudi()
  await carica()
}

import type { ImpostazioniRisparmio } from '~/composables/useRisparmio'
</script>
