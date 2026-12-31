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

      <RichiestaVisibili :mio-id="mioId" />

      <!-- titolo grande con il conteggio -->
      <h1 class="font-display text-[58px] leading-[0.92] tracking-[-0.035em] px-1 -mt-1">
        Il tuo<br />mese
      </h1>

      <p v-if="contiErrore" class="card p-5 text-[14px] flex items-start gap-2">
        <span class="h-2 w-2 rounded-full bg-danger shrink-0 mt-1.5" />
        <span>Non riesco a leggere i conti: {{ contiErrore }}</span>
      </p>

      <!-- primo accesso: imposta i conti -->
      <section v-if="!contoCorrente && !contiErrore" class="blocco-lime flex flex-col gap-4">
        <p class="text-[15px]">Quanti soldi hai sul conto che usi ogni giorno? Da lì calcolo quanto puoi spendere.</p>
        <button type="button" class="btn-primary h-14" @click="apri('iniziale')">Imposta i saldi</button>
      </section>

      <!-- card dei conti che scorrono di lato -->
      <div v-if="contoCorrente" class="-mx-3 px-3 flex gap-2 overflow-x-auto snap-x snap-mandatory pb-1 [scrollbar-width:none]">
        <section v-for="c in carte" :key="c.id" :class="c.classe"
          class="snap-start shrink-0 w-[78%] min-h-[248px] flex flex-col !p-4">
          <div class="flex items-start justify-between">
            <span class="h-12 w-12 rounded-full bg-on-acc text-white flex items-center justify-center" aria-hidden="true">
              <svg v-if="c.k === 'corrente'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M15.5 14.5h2"/></svg>
              <svg v-else-if="c.k === 'risparmio'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="13" r="7.5"/><path d="M12 2.5v3M9 13h6"/></svg>
              <svg v-else-if="c.k === 'altro'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><ellipse cx="12" cy="7" rx="7.5" ry="3"/><path d="M4.5 7v5c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V7M4.5 12v5c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-5"/></svg>
              <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/></svg>
            </span>
            <button type="button" class="h-12 w-12 rounded-full border border-on-acc/60 flex items-center justify-center"
              :aria-label="c.azioneNome" @click="c.azione()">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>
            </button>
          </div>
          <h2 class="font-display text-[36px] leading-[0.95] tracking-[-0.03em] mt-auto pt-6 pb-[0.15em] line-clamp-2 break-words">{{ c.nome }}</h2>
          <div class="mt-3 flex items-center gap-3">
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
        <button type="button" @click="apri('nuovo')"
          class="snap-start shrink-0 w-[40%] rounded-[28px] border-2 border-dashed border-fg/25 flex flex-col items-center justify-center gap-2 text-[14px] text-fg-muted">
          <span class="text-[28px] leading-none">+</span>Aggiungi conto
        </button>
      </div>

      <!-- entrata ricorrente registrata da sola: conta solo se è arrivata davvero -->
      <section v-if="contoCorrente && attesa" class="blocco-lime flex flex-col gap-3">
        <p class="text-[20px] leading-snug"><b>{{ attesa.nome }}</b>, {{ eur2(attesa.importo) }}: sono arrivati sul conto?</p>
        <p class="text-[13px] text-fg-muted">Li aspettavi il {{ formatData(attesa.data) }}. Finché non confermi, non li conto in quello che puoi spendere.</p>
        <p v-if="errAttesa" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errAttesa }}</p>
        <div class="flex gap-2">
          <button type="button" :disabled="salvando" class="btn bg-on-acc text-white h-14 flex-1" @click="confermaAttesa(true)">Sì, sono arrivati</button>
          <button type="button" :disabled="salvando" class="rounded-full px-5 bg-white/60 text-on-acc text-[15px] font-medium" @click="confermaAttesa(false)">Non ancora</button>
        </div>
      </section>

      <!-- puoi spendere: il numero grande da solo. Se i soldi non bastano cambia tutto il blocco,
           non solo la scritta: fondo corallo, simbolo e una frase diversa -->
      <section v-if="contoCorrente && disp" :class="mancano ? 'blocco-corallo mt-2' : 'px-1 pt-4'">
        <h2 class="titolo text-[28px] flex items-center gap-2.5">
          <svg v-if="mancano" width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" class="shrink-0"><circle cx="12" cy="12" r="12" fill="rgb(var(--on-acc))"/><path d="M12 6v11M7.5 12.7 12 17.2l4.5-4.5" fill="none" stroke="rgb(var(--acc-corallo))" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          {{ mancano ? 'Ti mancano' : 'Puoi spendere' }}
        </h2>
        <div class="font-display text-[76px] leading-none tracking-[-0.04em] mt-3 whitespace-nowrap">
          {{ eur0(Math.abs(dispArrotondato)) }}
        </div>
        <div class="text-[15px] mt-2">
          {{ mancano ? 'circa, per coprire tutto fino al' : 'circa, fino al' }} {{ formatGiorno(disp.orizzonte.fine) }}
        </div>
        <div class="mt-3 flex items-center justify-between gap-3">
          <span class="text-[13px] text-fg-muted">{{ perche }}</span>
          <button type="button" class="freccia shrink-0" @click="mostraCalcolo = !mostraCalcolo">
            {{ mostraCalcolo ? 'Nascondi' : 'Come si calcola' }}
          </button>
        </div>
        <div v-if="mostraCalcolo" class="card p-5 mt-3 flex flex-col gap-2 text-[14px] text-left">
          <div class="flex justify-between"><span class="text-fg-muted">Saldo day by day</span><span>{{ eur2(disp.saldo) }}</span></div>
          <div v-for="a in disp.altri" :key="a.id" class="flex justify-between gap-3"><span class="text-fg-muted truncate">{{ a.nome }}</span><span class="whitespace-nowrap">{{ a.saldo < 0 ? '' : '+' }}{{ eur2(a.saldo) }}</span></div>
          <div v-if="disp.nonConfermate > 0" class="flex justify-between">
            <span class="text-fg-muted">Entrate da confermare</span><span>−{{ eur2(disp.nonConfermate) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-fg-muted">Da pagare entro il {{ formatData(disp.orizzonte.fine) }}</span><span>−{{ eur2(disp.fisseRestanti) }}</span>
          </div>
          <div v-for="d in disp.dettaglio" :key="d.id" class="flex justify-between gap-3 text-[13px] text-fg-muted pl-3">
            <span class="truncate">{{ d.nome }} · {{ d.data ? formatData(d.data) : 'stima' }}</span><span>{{ eur2(d.restante) }}</span>
          </div>
          <div v-if="disp.tasseAncora > 0.5" class="flex justify-between">
            <span class="text-fg-muted">Tasse da mettere da parte (stima)</span><span>−{{ eur2(disp.tasseAncora) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-fg-muted">Risparmio da mettere da parte</span><span>−{{ eur2(disp.risparmioAncora) }}</span>
          </div>
          <div v-if="disp.versatoFondi > 0" class="flex justify-between text-[13px] text-fg-muted pl-3">
            <span>già messo in fondi e polizze</span><span>{{ eur2(disp.versatoFondi) }}</span>
          </div>
          <div class="flex justify-between border-t border-border pt-2 mt-1">
            <span>Disponibile</span><span class="font-semibold">{{ eur2(disp.disponibile) }}</span>
          </div>
          <div v-if="Math.abs(mioSaldo) > 0.01" class="flex justify-between text-fg-muted">
            <span>{{ mioSaldo > 0 ? `${altroNome} è indietro di` : `Sei indietro con ${altroNome} di` }}</span><span>{{ eur2(Math.abs(mioSaldo)) }}</span>
          </div>
          <p class="text-[13px] text-fg-muted">
            Conto solo i soldi che hai già. Esclusi: entrate in arrivo{{ esclusi }}.
            <template v-if="disp.orizzonte.motivo === 'mese'"> Se hai uno stipendio, aggiungilo con "Ripeti ogni mese": il calcolo si fermerà al giorno prima.</template>
            <template v-if="fisse.length === 0"> Nessuna spesa fissa segnata: numero ottimistico.</template>
          </p>
          <button type="button" class="self-start text-[14px] underline underline-offset-4" @click="apri('fisse')">
            {{ fisse.length ? 'Spese fisse' : 'Scegli le spese fisse' }}
          </button>
        </div>
      </section>

      <!-- il gesto del risparmio, quando arriva un'entrata -->
      <GestoRisparmio v-if="contoCorrente && contoRisparmio && !attesa" :household-id="household.id" :user-id="mioId"
        :conto-corrente-id="contoCorrente.id" :conto-risparmio-id="contoRisparmio.id" :imp="imp"
        :ancora-da-mettere="disp?.risparmioAncora ?? 0" @fatto="ricarica" />

      <!-- in arrivo: ricorrenti dei prossimi 30 giorni -->
      <section v-if="inArrivo.length" class="pt-2">
        <div class="flex items-baseline justify-between px-1">
          <h2 class="titolo text-[28px]">In arrivo</h2>
          <NuxtLink to="/ricorrenti" class="freccia">Ricorrenti</NuxtLink>
        </div>
        <div class="flex flex-col gap-1.5 mt-3">
          <div v-for="r in inArrivo" :key="r.id" class="rounded-[24px] bg-surface px-4 py-3.5 flex items-center gap-3">
            <IconaCategoria :nome="r.nomeCat" :emoji="r.icona" :entrata="r.entrata" :size="40" />
            <div class="flex-1 min-w-0">
              <div class="text-[17px] truncate">{{ r.titolo }}</div>
              <div class="text-[13px] text-fg-muted flex flex-wrap items-center gap-x-2 gap-y-1">{{ r.quando }}<PillPersona v-if="r.comune" comune /></div>
            </div>
            <span class="text-[17px] whitespace-nowrap">{{ r.entrata ? '+' : '−' }}{{ eur2(r.importo) }}</span>
          </div>
        </div>
      </section>

      <!-- movimenti che sembrano ricorrenti, da confermare in Ricorrenti -->
      <!-- a gennaio: il riassunto dell'anno appena finito -->
      <NuxtLink v-if="annoFinito" :to="`/il-tuo-anno?anno=${annoFinito}`" class="blocco-sage flex items-center justify-between gap-3">
        <span class="titolo text-[32px]">Il tuo {{ annoFinito }}</span>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0"><path d="M9 6l6 6-6 6"/></svg>
      </NuxtLink>

      <NuxtLink v-if="nSuggerite" to="/ricorrenti" class="card p-5 flex items-center gap-3">
        <span class="flex-1 text-[15px]">
          {{ nSuggerite === 1 ? 'Un movimento sembra ripetersi ogni mese' : `${nSuggerite} movimenti sembrano ripetersi ogni mese` }}:
          li rendo ricorrenti?
        </span>
        <span class="freccia shrink-0">Guarda</span>
      </NuxtLink>

      <!-- saldo con il partner -->
      <NuxtLink v-if="members.length === 2" to="/noi" class="blocco-lilac flex items-center gap-4 mt-2">
        <div class="flex -space-x-2 shrink-0" aria-hidden="true">
          <SegnoPersona v-for="m in members" :key="m.user_id" :id="m.user_id" :size="44" class="rounded-full border-2 border-[rgb(var(--acc-lilac))]" />
        </div>
        <div class="flex-1 min-w-0">
          <div class="text-[13px] text-fg-muted">Equilibrio con {{ altroNome }}</div>
          <div class="font-display text-[22px] leading-tight">{{ saldoTesto }}</div>
          <div v-if="saldoCaricato && Math.abs(mioSaldo) > 0.01" class="text-[14px] mt-0.5">
            {{ mioSaldo > 0 ? `${altroNome} è indietro di` : 'Sei indietro di' }} <span class="font-medium tabular-nums">{{ eur2(Math.abs(mioSaldo)) }}</span>
          </div>
        </div>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" class="shrink-0"><path d="M7 17 17 7M9 7h8v8"/></svg>
      </NuxtLink>
    </div>

    <!-- primo accesso: tutti e due i conti -->
    <BottomSheet :open="sheet === 'iniziale'" title="I tuoi conti" @close="chiudi">
      <label for="sh-cor" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Conto day by day (€)</label>
      <input id="sh-cor" v-model="fImporto" type="text" inputmode="decimal" placeholder="0,00" class="field" />
      <label for="sh-ris" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mt-4 mb-2">Conto risparmio (€), se ce l'hai</label>
      <input id="sh-ris" v-model="fRisp" type="text" inputmode="decimal" placeholder="Lascia vuoto se non ce l'hai" class="field" />
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-4" @click="salvaIniziale">
        {{ salvando ? 'Salvo…' : 'Salva' }}
      </button>
    </BottomSheet>

    <!-- aggiungi un conto -->
    <BottomSheet :open="sheet === 'nuovo'" title="Nuovo conto" @close="chiudi">
      <div v-if="!contoBuoni" class="grid grid-cols-2 gap-2 mb-4" role="group" aria-label="Tipo di conto">
        <button type="button" :aria-pressed="!fBuoni" :class="!fBuoni ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
          class="rounded-full py-3 text-[14px] font-medium" @click="fBuoni = false">Conto o contanti</button>
        <button type="button" :aria-pressed="fBuoni" :class="fBuoni ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
          class="rounded-full py-3 text-[14px] font-medium" @click="fBuoni = true">Buoni pasto</button>
      </div>
      <template v-if="!fBuoni">
        <label for="sh-nome" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Nome</label>
        <input id="sh-nome" v-model="fNome" type="text" maxlength="30" placeholder="es. Contanti, seconda carta" class="field mb-4" />
      </template>
      <label for="sh-saldo" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Saldo di oggi (€)</label>
      <input id="sh-saldo" v-model="fImporto" type="text" inputmode="decimal" placeholder="0,00" class="field" />
      <label v-if="!fBuoni" class="flex items-center justify-between gap-4 mt-5 cursor-pointer">
        <span class="text-[15px]">Conta in "Puoi spendere"</span>
        <input v-model="fConta" type="checkbox" class="h-6 w-6 shrink-0 accent-[rgb(var(--primary))]" />
      </label>
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-5" @click="creaConto">
        {{ salvando ? 'Salvo…' : 'Aggiungi' }}
      </button>
    </BottomSheet>

    <!-- uno degli altri conti -->
    <BottomSheet :open="sheet === 'conto'" :title="contoAperto?.nome || 'Conto'" @close="chiudi">
      <div class="grid grid-cols-2 gap-2 mb-5">
        <button type="button" class="btn-secondary" @click="apriSposta(contoAperto!.id)">Sposta soldi</button>
        <button type="button" class="btn-secondary" @click="apriRiallinea(contoAperto!.id)">Correggi saldo</button>
      </div>
      <label for="sh-rinomina" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Nome</label>
      <input id="sh-rinomina" v-model="fNome" type="text" maxlength="30" class="field" />
      <label class="flex items-center justify-between gap-4 mt-5 cursor-pointer">
        <span class="text-[15px]">Conta in "Puoi spendere"</span>
        <input v-model="fConta" type="checkbox" class="h-6 w-6 shrink-0 accent-[rgb(var(--primary))]" />
      </label>
      <p v-if="errSheet" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errSheet }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-5" @click="modificaConto">
        {{ salvando ? 'Salvo…' : 'Salva' }}
      </button>
      <button v-if="!confermaTogli" type="button" class="w-full text-[14px] text-fg-muted underline underline-offset-4 py-4" @click="confermaTogli = true">Elimina conto</button>
      <template v-else>
        <p class="mt-4 text-[13px] text-fg-muted">Il saldo sparisce da Io. I movimenti già registrati restano. Non si annulla.</p>
        <button type="button" :disabled="salvando" class="btn-secondary w-full mt-3" @click="togliConto">Conferma: elimina</button>
      </template>
    </BottomSheet>

    <SpostaSoldi :open="sheet === 'sposta'" :household-id="household?.id || ''" :conti="contiSposta" :da="spostaDa" :a="spostaA"
      @close="chiudi" @fatto="spostato" />

    <!-- riallinea -->
    <BottomSheet :open="sheet === 'riallinea'" title="Correggi saldo" @close="chiudi">
      <div v-if="contiRiallinea.length > 1" class="flex flex-wrap gap-2 mb-4" role="group" aria-label="Conto">
        <button v-for="o in contiRiallinea" :key="o.id" type="button" :aria-pressed="contoScelto === o.id"
          :class="contoScelto === o.id ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
          class="rounded-full py-3 px-4 flex-auto text-[14px] font-medium" @click="apriRiallinea(o.id)">{{ o.nome }}</button>
      </div>
      <label for="sh-reale" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">Saldo vero di oggi (€)</label>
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
      <p class="text-[14px] text-fg-muted mb-4">Affitto, bollette, abbonamenti: le tengo da parte.</p>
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
const { calcola, leggiSpese } = useSaldo()
const { leggiImpostazioni, targetMese, ultimoPareggio } = useRisparmio()
const { genera } = useRicorrenti()
const probabili = useRicorrenzeProbabili()
const nSuggerite = ref(0)
// a gennaio, solo se l'anno appena finito ha abbastanza spese da raccontare
const annoFinito = ref(0)
async function cercaAnnoFinito(hid: string) {
  const oggi = new Date()
  if (oggi.getMonth() !== 0) return
  const anno = oggi.getFullYear() - 1
  const { count } = await supabase.from('spese').select('id', { count: 'exact', head: true })
    .eq('household_id', hid).gte('data', `${anno}-01-01`).lte('data', `${anno}-12-31`)
  if ((count ?? 0) >= 20) annoFinito.value = anno
}
const { caricaConti, nonSuiBuoni, saldoConto } = useConti()
const { calcola: calcolaPuoiSpendere, segnaArrivata, nonArrivata } = usePuoiSpendere()

const f0 = (n: number) => Math.round(n).toLocaleString('it-IT')
const f2 = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const eur0 = (n: number) => `${n < 0 ? '−' : ''}€${f0(Math.abs(n))}`
const eur2 = (n: number) => `${n < 0 ? '−' : ''}€${f2(Math.abs(n))}`
const oggiStr = () => new Date().toLocaleDateString('sv-SE')
const formatData = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })

const formatGiorno = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })

const num = (t: string) => leggiImporto(t, true)

const pronto = ref(false)
const mioId = ref('')
const categorie = ref<any[]>([])
const risparmioTarget = ref(0)
const imp = ref<ImpostazioniRisparmio>({ pct: null, mensile: null, impostePct: 0, profilo: null })
const contiErrore = ref('')
const contoCorrente = ref<any>(null)
const contoRisparmio = ref<any>(null)
const contoBuoni = ref<any>(null)
const contiAltri = ref<any[]>([])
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

// si guarda il numero mostrato: con −3 € si vedrebbe "Ti mancano €0"
const mancano = computed(() => dispArrotondato.value < 0)

// perché il conto si ferma proprio quel giorno
const perche = computed(() => {
  const o = disp.value?.orizzonte
  if (!o) return ''
  if (o.motivo === 'ritardo') return 'Aspetto un\'entrata che non è ancora arrivata: guardo una settimana avanti.'
  if (o.motivo === 'mese') return 'Guardo un mese avanti.'
  const r = o.entrata
  return `Il ${formatData(r.prossima)} arriva ${r.descrizione || categorie.value.find((c: any) => c.id === r.categoria_id)?.name || 'la tua entrata'}.`
})

// entrata ricorrente da confermare, una alla volta
const attesa = computed(() => disp.value?.daConfermare?.[0] ?? null)
const errAttesa = ref('')
async function confermaAttesa(si: boolean) {
  if (!attesa.value) return
  errAttesa.value = ''
  salvando.value = true
  try {
    if (si) segnaArrivata(String(attesa.value.id))
    else await nonArrivata(attesa.value.id)
    await caricaTarget()
    await ricarica()
  } catch (e: any) {
    errAttesa.value = e?.message || 'Non sono riuscita a salvare'
  }
  salvando.value = false
}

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
    k: 'corrente', id: contoCorrente.value.id, nome: 'Day by day', classe: 'blocco-lime', saldo: contoCorrente.value.saldo, barra: null,
    nota: giorniDaAllineamento.value > 14 ? `Corretto ${giorniDaAllineamento.value} giorni fa` : `Corretto ${etichettaAllineamento.value}`,
    azioneNome: 'Correggi saldo', azione: () => apriRiallinea(contoCorrente.value.id)
  })
  if (contoRisparmio.value) l.push({
    k: 'risparmio', id: contoRisparmio.value.id, nome: 'Risparmio', classe: 'blocco-sage', saldo: contoRisparmio.value.saldo, barra: null, nota: '',
    azioneNome: 'Apri Risparmio', azione: () => navigateTo('/risparmio')
  })
  for (const c of contiAltri.value) l.push({
    k: 'altro', id: c.id, nome: c.nome, classe: 'blocco-lilac', saldo: c.saldo, barra: null,
    nota: c.nel_disponibile ? '' : 'Fuori da "Puoi spendere"',
    azioneNome: `Apri ${c.nome}`, azione: () => apriConto(c.id)
  })
  if (contoBuoni.value) l.push({
    k: 'buoni', id: contoBuoni.value.id, nome: 'Buoni pasto', classe: 'blocco-sand', saldo: contoBuoni.value.saldo, barra: null, nota: '',
    azioneNome: 'Correggi saldo', azione: () => apriRiallinea(contoBuoni.value.id)
  })
  return l
})

// cosa resta fuori da "Puoi spendere", oltre alle entrate future
const esclusi = computed(() => [
  ...(contoBuoni.value ? ['buoni pasto'] : []),
  ...contiAltri.value.filter(c => !c.nel_disponibile).map(c => c.nome)
].map(n => `, ${n}`).join(''))

// ricorrenti dei prossimi 30 giorni (tue, o pagate dal conto comune)
const inArrivo = ref<any[]>([])
const altroNome = computed(() => members.value.find((m: any) => m.user_id !== mioId.value)?.display_name || 'il partner')
const mioSaldo = computed(() => saldoTotali.value?.[mioId.value] ?? 0)
const saldoTesto = computed(() => {
  if (!saldoCaricato.value) return 'Calcolo…'
  if (mioSaldo.value > 0.01) return `Tocca a ${altroNome.value}`
  if (mioSaldo.value < -0.01) return 'Tocca a te'
  return 'Siete in pari'
})

// ---------- caricamento ----------
async function caricaCategorie() {
  if (!household.value) return
  const { data } = await supabase.from('categories').select('*').eq('household_id', household.value.id)
  categorie.value = data || []
}

// obiettivo del mese: in euro, o in percentuale delle entrate nette arrivate questo mese
async function caricaTarget() {
  imp.value = await leggiImpostazioni(household.value.id, mioId.value)
  let entrateMese = 0
  if (imp.value.pct) {
    const d = new Date()
    const inizio = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
    const { data } = await supabase.from('guadagni').select('importo, iva, conto_id')
      .eq('household_id', household.value.id).eq('chi_guadagna', mioId.value).gte('data', inizio).lte('data', oggiStr())
    const conta = await nonSuiBuoni(household.value.id, mioId.value).catch(() => (r: any) => !r.conto_id)
    for (const g of data || []) if (conta(g)) entrateMese += Number(g.importo) - (Number(g.iva) || 0)
  }
  risparmioTarget.value = targetMese(imp.value, entrateMese)
}

async function caricaContiPagina() {
  contiErrore.value = ''
  try {
    const hid = household.value.id
    const lista = await caricaConti(hid, mioId.value)
    const cor = lista.find(c => c.tipo === 'corrente')
    const ris = lista.find(c => c.tipo === 'risparmio')
    const buo = lista.find(c => c.tipo === 'buoni')
    const altri = lista.filter(c => c.tipo === 'altro')
    const [sc, sr, sb, sa] = await Promise.all([
      cor ? saldoConto(cor, mioId.value, hid) : Promise.resolve(null),
      ris ? saldoConto(ris, mioId.value, hid) : Promise.resolve(null),
      buo ? saldoConto(buo, mioId.value, hid) : Promise.resolve(null),
      Promise.all(altri.map(c => saldoConto(c, mioId.value, hid)))
    ])
    contoCorrente.value = cor && sc ? { ...cor, ...sc } : null
    contoRisparmio.value = ris && sr ? { ...ris, ...sr } : null
    contoBuoni.value = buo && sb ? { ...buo, ...sb } : null
    contiAltri.value = altri.map((c, i) => ({ ...c, ...sa[i] }))
  } catch (e: any) {
    contiErrore.value = e?.message || 'errore sconosciuto'
    contoCorrente.value = null
    contoRisparmio.value = null
    contoBuoni.value = null
    contiAltri.value = []
  }
}

async function caricaDisp() {
  if (!contoCorrente.value) { disp.value = null; return }
  try {
    disp.value = await calcolaPuoiSpendere({
      householdId: household.value.id,
      userId: mioId.value,
      contoId: contoCorrente.value.id,
      saldo: contoCorrente.value.saldo,
      altri: contiAltri.value.filter(c => c.nel_disponibile).map(c => ({ id: c.id, nome: c.nome, saldo: c.saldo })),
      risparmio: contoRisparmio.value,
      categorie: categorie.value,
      target: risparmioTarget.value,
      imp: imp.value
    })
  } catch {
    disp.value = null
  }
}

async function caricaInArrivo() {
  const oggi = oggiStr()
  const fra30 = new Date(); fra30.setDate(fra30.getDate() + 30)
  const { data, error } = await supabase.from('ricorrenti')
    .select('id, tipo, importo, categoria_id, descrizione, prossima, chi_paga, pagatore_tipo')
    .eq('household_id', household.value.id).eq('attiva', true)
    .gt('prossima', oggi).lte('prossima', fra30.toLocaleDateString('sv-SE')).order('prossima')
  if (error) { inArrivo.value = []; return }
  const cat = (id: string) => categorie.value.find((c: any) => c.id === id)
  inArrivo.value = (data || [])
    .filter((r: any) => r.chi_paga === mioId.value || r.pagatore_tipo === 'comune')
    .slice(0, 4)
    .map((r: any) => {
      const c = cat(r.categoria_id)
      const giorni = Math.round((new Date(`${r.prossima}T12:00:00`).getTime() - new Date(`${oggi}T12:00:00`).getTime()) / 86400000)
      return {
        id: r.id, importo: Number(r.importo), entrata: r.tipo === 'guadagno', comune: r.pagatore_tipo === 'comune',
        nomeCat: c?.name || '', icona: c?.icon || '',
        titolo: r.descrizione || c?.name || (r.tipo === 'guadagno' ? 'Entrata' : 'Spesa'),
        quando: giorni <= 1 ? 'domani' : `tra ${giorni} giorni · ${formatData(r.prossima)}`
      }
    })
}

// l'equilibrio con il partner legge le spese dall'ultimo pareggio: si carica dopo il primo rendering
async function caricaSaldo() {
  if (members.value.length !== 2) return
  try {
    const { data: dal } = await ultimoPareggio(household.value.id)
    const spese = await leggiSpese(household.value.id, dal)
    saldoTotali.value = await calcola(spese, members.value, household.value.id, dal)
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
  await Promise.all([caricaDisp(), caricaInArrivo()])
  pronto.value = true
  caricaSaldo()
  cercaAnnoFinito(household.value.id)
  probabili.carica(household.value.id, mioId.value)
    .then(l => { nSuggerite.value = l.filter(s => propostaDi(s, mioId.value, mioId.value)).length })
    .catch(() => { nSuggerite.value = 0 })
})

// ---------- finestre ----------
type Sheet = null | 'iniziale' | 'nuovo' | 'conto' | 'sposta' | 'riallinea' | 'fisse'
const sheet = ref<Sheet>(null)
const salvando = ref(false)
const errSheet = ref('')
const fImporto = ref('')
const fRisp = ref('')
const fNome = ref('')
const fConta = ref(true)
const fBuoni = ref(false)
const contoScelto = ref('') // id del conto da correggere o modificare
const confermaTogli = ref(false)
const spostaDa = ref('')
const spostaA = ref('')

function apri(s: Exclude<Sheet, null>) {
  errSheet.value = ''
  fImporto.value = ''
  fRisp.value = ''
  fNome.value = ''
  fConta.value = true
  fBuoni.value = false
  confermaTogli.value = false
  sheet.value = s
}
// il campo parte dal saldo che l'app conosce: si corregge solo quello che non torna
function apriRiallinea(id: string) {
  apri('riallinea')
  contoScelto.value = id
  fImporto.value = saldoPerCampo(saldoScelto.value)
}
function chiudi() { sheet.value = null }

async function ricarica() {
  await caricaContiPagina()
  await caricaDisp()
}

// ---------- altri conti ----------
const contoAperto = computed(() => contiAltri.value.find(c => c.id === contoScelto.value) ?? null)
function apriConto(id: string) {
  apri('conto')
  contoScelto.value = id
  fNome.value = contoAperto.value?.nome ?? ''
  fConta.value = !!contoAperto.value?.nel_disponibile
}

// tra i buoni pasto e gli altri conti non passano soldi
const contiSposta = computed(() =>
  [contoCorrente.value, contoRisparmio.value, ...contiAltri.value].filter(Boolean).map((c: any) => ({ id: c.id, nome: c.nome })))
function apriSposta(verso: string) {
  spostaDa.value = contoCorrente.value.id
  spostaA.value = verso
  apri('sposta')
}
async function spostato() {
  chiudi()
  await ricarica()
}

const nomeUsato = (nome: string, tranne = '') =>
  contiRiallinea.value.some(c => c.id !== tranne && c.nome.toLowerCase() === nome.toLowerCase())

async function creaConto() {
  errSheet.value = ''
  const nome = fBuoni.value ? 'Buoni pasto' : fNome.value.trim()
  if (!nome) { errSheet.value = 'Dai un nome al conto'; return }
  if (nomeUsato(nome)) { errSheet.value = 'Hai già un conto con questo nome'; return }
  const v = num(fImporto.value)
  if (isNaN(v)) { errSheet.value = 'Importo non valido'; return }
  // contano i movimenti DOPO la data del saldo: con la data di ieri entrano anche quelli di oggi,
  // che su un conto appena creato sono per forza successivi
  const ieri = new Date(); ieri.setDate(ieri.getDate() - 1)
  salvando.value = true
  const { error } = await supabase.from('conti').insert({
    household_id: household.value.id,
    user_id: mioId.value,
    tipo: fBuoni.value ? 'buoni' : 'altro',
    nome,
    saldo_iniziale: v,
    data_saldo: ieri.toLocaleDateString('sv-SE'),
    ...(fBuoni.value ? {} : { nel_disponibile: fConta.value })
  })
  salvando.value = false
  if (error) { errSheet.value = error.message; return }
  chiudi()
  await ricarica()
}

async function modificaConto() {
  errSheet.value = ''
  const nome = fNome.value.trim()
  if (!nome) { errSheet.value = 'Dai un nome al conto'; return }
  if (nomeUsato(nome, contoScelto.value)) { errSheet.value = 'Hai già un conto con questo nome'; return }
  salvando.value = true
  const { data, error } = await supabase.from('conti').update({ nome, nel_disponibile: fConta.value })
    .eq('id', contoScelto.value).select('id')
  salvando.value = false
  if (error || !data?.length) { errSheet.value = error?.message || 'Non sono riuscita a salvare'; return }
  chiudi()
  await ricarica()
}

async function togliConto() {
  errSheet.value = ''
  salvando.value = true
  const { error } = await supabase.rpc('togli_conto', { p_id: contoScelto.value })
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

// i conti tra cui scegliere nel riallineamento
const contiRiallinea = computed<any[]>(() =>
  [contoCorrente.value, contoRisparmio.value, ...contiAltri.value, contoBuoni.value].filter(Boolean))
const contoDaRiallineare = computed(() => contiRiallinea.value.find(c => c.id === contoScelto.value) ?? null)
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
import type { ImpostazioniRisparmio } from '~/composables/useRisparmio'
</script>
