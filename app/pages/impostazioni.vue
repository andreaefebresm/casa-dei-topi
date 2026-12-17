<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">
    <div class="flex flex-col gap-3 px-3 pt-4">

      <AppHeader title="Impostazioni" indietro="/" :avatar="false" />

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

      <!-- ricorrenti -->
      <NuxtLink to="/ricorrenti" class="card p-5 flex items-center justify-between">
        <span>Spese ricorrenti</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
      </NuxtLink>

      <!-- spese fisse -->
      <section class="card p-5 flex flex-col gap-4">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Spese fisse</div>
        <p class="text-fg-muted text-[14px]">
          Le categorie che pesano ogni mese e non puoi evitare (affitto, bollette, abbonamenti). In Home vengono tolte dal Disponibile prima che le paghi.
        </p>
        <div class="flex flex-wrap gap-2">
          <button v-for="c in categorieSpesa" :key="c.id" type="button" :aria-pressed="!!c.fissa"
            :class="c.fissa ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
            class="rounded-full pl-1.5 pr-4 py-1.5 text-[14px] inline-flex items-center gap-2" @click="toggleFissa(c)"><span class="chip-ico"><IconaCategoria :nome="c.name" :emoji="c.icon" :entrata="false" :size="28" /></span>{{ c.name }}</button>
        </div>
        <p v-if="fisseError" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ fisseError }}</p>
      </section>

      <!-- risparmio -->
      <section class="card p-5 flex flex-col gap-4">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Risparmio</div>
        <div>
          <label for="im-risp" class="text-fg-muted text-[13px] block mb-2">Quanto vuoi mettere da parte ogni mese (€)</label>
          <input id="im-risp" v-model="risparmioMese" type="text" inputmode="decimal" placeholder="es. 400" class="field" />
        </div>

        <!-- controllo di realismo -->
        <div v-if="previsione" class="bg-surface-muted rounded-2xl px-4 py-3 text-[14px] flex flex-col gap-2">
          <div class="flex items-center gap-2">
            <span class="h-2 w-2 rounded-full shrink-0" :class="previsione.stato === 'ok' ? 'bg-success' : previsione.stato === 'taglia' ? 'bg-warning' : 'bg-danger'" />
            <span class="font-medium">
              {{ previsione.stato === 'ok' ? 'Sostenibile'
                : previsione.stato === 'taglia' ? 'Possibile, tagliando un po\''
                : 'Irrealistico con le tue entrate e spese' }}
            </span>
          </div>
          <p class="text-fg-muted">
            <template v-if="previsione.stato === 'ok'">
              Dopo spese fisse e variabili ti restano circa {{ eur(previsione.margine) }} al mese.
            </template>
            <template v-else-if="previsione.stato === 'taglia'">
              Ti mancano circa {{ eur(-previsione.margine) }} al mese: dovresti ridurre le spese variabili del {{ Math.round(previsione.percTaglio) }}%.
            </template>
            <template v-else>
              Ti mancano circa {{ eur(-previsione.margine) }} al mese, più di un quarto delle spese variabili.
            </template>
            Con questo andamento puoi mettere da parte circa {{ eur(previsione.sostenibile) }}.
          </p>
          <details class="text-[13px] text-fg-muted">
            <summary class="cursor-pointer underline underline-offset-4">Come si calcola</summary>
            <div class="mt-2 flex flex-col gap-1">
              <div class="flex justify-between"><span>Entrate medie{{ usaFiscale ? ' (senza IVA, dopo imposte)' : '' }}</span><span>{{ eur(previsione.entrate) }}</span></div>
              <div class="flex justify-between"><span>Spese fisse medie</span><span>−{{ eur(previsione.fisse) }}</span></div>
              <div class="flex justify-between"><span>Spese variabili medie</span><span>−{{ eur(previsione.variabile) }}</span></div>
              <div class="flex justify-between"><span>Risparmio che vuoi</span><span>−{{ eur(previsione.target) }}</span></div>
              <p class="mt-1">Medie sugli ultimi {{ previsione.mesi }} {{ previsione.mesi === 1 ? 'mese completo' : 'mesi completi' }}. Conta solo quello che hai pagato tu. "Da tagliare" vuol dire fino al 25% delle spese variabili: è una soglia mia, non una regola.</p>
            </div>
          </details>
        </div>
        <p v-else class="text-fg-muted text-[13px]">
          Il controllo di realismo appare quando c'è almeno un mese completo di entrate e spese.
        </p>

        <p v-if="rispError" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ rispError }}</p>
        <p v-if="rispOk" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-success shrink-0" />Salvato</p>
        <button type="button" :disabled="loadingRisp" class="btn-primary w-full disabled:opacity-40" @click="salvaRisparmio">
          {{ loadingRisp ? 'Salvataggio…' : 'Salva obiettivo' }}
        </button>
      </section>

      <!-- partita IVA (facoltativa) -->
      <section class="card p-5 flex flex-col gap-4">
        <div class="flex items-center justify-between gap-3">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Partita IVA e tasse</div>
          <button v-if="!usaFiscale" type="button" class="text-[14px] underline underline-offset-4" @click="fiscaleAperto = true">Ho la partita IVA</button>
        </div>
        <p v-if="!usaFiscale" class="text-fg-muted text-[14px]">
          Se fatturi, l'IVA e una parte dell'imponibile non sono soldi tuoi. Attivalo per tenerne conto nel Report e nel Disponibile. Se non hai la partita IVA, ignoralo.
        </p>

        <template v-else>
          <p class="text-fg-muted text-[14px]">
            Serve a calcolare quanto puoi spendere davvero. L'IVA e una parte dell'imponibile non sono soldi tuoi.
          </p>
          <div>
            <label for="im-imposte" class="text-fg-muted text-[13px] block mb-2">Imposte sull'imponibile (IRPEF + INPS), in %</label>
            <input id="im-imposte" v-model="impostePct" type="text" inputmode="decimal" placeholder="es. 25" class="field" />
            <p class="text-fg-muted text-[13px] mt-2">Chiedi al tuo commercialista la percentuale prevista per quest'anno.</p>
          </div>
          <p v-if="taxError" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ taxError }}</p>
          <p v-if="taxOk" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-success shrink-0" />Salvato</p>
          <button type="button" :disabled="loadingTax" class="btn-primary w-full disabled:opacity-40" @click="salvaTasse">
            {{ loadingTax ? 'Salvataggio…' : 'Salva' }}
          </button>

          <div v-if="fondo" class="border-t border-border pt-4 flex flex-col gap-2 text-[14px]">
            <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted mb-1">Fondo tasse</div>
            <div class="flex justify-between"><span class="text-fg-muted">IVA incassata</span><span>{{ eur(fondo.iva) }}</span></div>
            <div class="flex justify-between"><span class="text-fg-muted">Imposte accantonate</span><span>{{ eur(fondo.imposte) }}</span></div>
            <div class="flex justify-between"><span class="text-fg-muted">Pagato in Tasse</span><span>{{ eur(fondo.pagato) }}</span></div>
            <div class="flex justify-between items-center border-t border-border pt-3 mt-1">
              <span>Fondo</span>
              <span class="font-display text-[22px]">{{ eur(fondo.iva + fondo.imposte - fondo.pagato) }}</span>
            </div>
            <p v-if="fondo.iva === 0" class="text-fg-muted text-[13px]">Nessuna entrata ha l'IVA indicata: il Fondo non è affidabile.</p>
            <p class="text-fg-muted text-[13px]">Calcolato su tutte le tue entrate registrate. Se è negativo, hai pagato più di quanto avevi messo da parte.</p>
          </div>
        </template>
      </section>

      <!-- come gestite le spese -->
      <section v-if="members.length > 1" class="card p-5 flex flex-col gap-5">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Come gestite le spese</div>

        <div>
          <div class="text-fg-muted text-[13px] mb-2">Avete un conto in comune?</div>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" :aria-pressed="!!household?.has_conto_comune"
              :class="household?.has_conto_comune ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full py-3 text-[14px] font-medium" @click="salvaImpostazioneHousehold({ has_conto_comune: true })">Sì</button>
            <button type="button" :aria-pressed="!household?.has_conto_comune"
              :class="!household?.has_conto_comune ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full py-3 text-[14px] font-medium" @click="salvaImpostazioneHousehold({ has_conto_comune: false })">No</button>
          </div>
        </div>

        <div>
          <div class="text-fg-muted text-[13px] mb-2">Spese private: il partner le vede?</div>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" :aria-pressed="household?.visibilita_spese_private === 'visibile'"
              :class="household?.visibilita_spese_private === 'visibile' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full py-3 text-[14px] font-medium" @click="salvaImpostazioneHousehold({ visibilita_spese_private: 'visibile' })">Visibili</button>
            <button type="button" :aria-pressed="household?.visibilita_spese_private === 'nascosta'"
              :class="household?.visibilita_spese_private === 'nascosta' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
              class="rounded-full py-3 text-[14px] font-medium" @click="salvaImpostazioneHousehold({ visibilita_spese_private: 'nascosta' })">Nascoste</button>
          </div>
          <p class="text-fg-muted text-[13px] mt-2">Vale per entrambi.</p>
        </div>
        <p v-if="impostazioneError" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ impostazioneError }}</p>
      </section>

      <!-- reddito -->
      <section v-if="members.length > 1" class="card p-5 flex flex-col gap-4">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Reddito</div>
        <p class="text-fg-muted text-[14px]">Visibile a entrambi. Serve solo a suggerire la percentuale di divisione.</p>
        <div v-if="partner" class="flex justify-between text-[14px]">
          <span class="text-fg-muted">{{ partner.display_name }}</span>
          <span>{{ redditiMap[partner.user_id] != null ? '€' + redditiMap[partner.user_id] : 'non inserito' }}</span>
        </div>
        <div class="flex justify-between text-[14px]">
          <span class="text-fg-muted">{{ mioDisplayName }} (tu)</span>
          <span>{{ miaId && redditiMap[miaId] != null ? '€' + redditiMap[miaId] : 'non inserito' }}</span>
        </div>
        <div>
          <label for="im-red" class="text-fg-muted text-[13px] block mb-2">Nuovo reddito mensile</label>
          <input id="im-red" v-model="nuovoReddito" type="text" inputmode="decimal" placeholder="es. 1800" class="field" />
        </div>
        <div>
          <label for="im-red-d" class="text-fg-muted text-[13px] block mb-2">In vigore dal</label>
          <input id="im-red-d" v-model="decorrenzaReddito" type="date" class="field" />
        </div>
        <p v-if="redditoError" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ redditoError }}</p>
        <p v-if="redditoOk" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-success shrink-0" />Reddito salvato</p>
        <button type="button" :disabled="loadingReddito" class="btn-primary w-full disabled:opacity-40" @click="salvaMioReddito">
          {{ loadingReddito ? 'Salvataggio…' : 'Salva reddito' }}
        </button>
      </section>

      <!-- divisione -->
      <section v-if="members.length === 2" class="card p-5 flex flex-col gap-4">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Divisione spese condivise</div>
        <div class="flex justify-between gap-3 text-[14px]">
          <span class="text-fg-muted">In vigore ora</span>
          <span class="text-right">
            {{ mioDisplayName }} {{ percAttuale }}% · {{ partner?.display_name }} {{ Math.round((100 - percAttuale) * 10) / 10 }}%
          </span>
        </div>
        <div v-if="suggerimento !== null" class="bg-surface-muted rounded-2xl px-4 py-3 text-[14px] flex justify-between items-center gap-3">
          <span class="text-fg-muted">In base ai redditi: tu {{ suggerimento }}%</span>
          <button type="button" class="shrink-0 underline underline-offset-4" @click="miaPerc = String(suggerimento)">Usa</button>
        </div>
        <p v-else class="text-fg-muted text-[13px]">Il suggerimento appare quando entrambi avete inserito il reddito.</p>

        <div>
          <label for="im-perc" class="text-fg-muted text-[13px] block mb-2">La tua quota (%)</label>
          <input id="im-perc" v-model="miaPerc" type="text" inputmode="decimal" placeholder="es. 50" class="field" />
        </div>
        <div>
          <label for="im-perc-d" class="text-fg-muted text-[13px] block mb-2">In vigore dal (non retroattivo)</label>
          <input id="im-perc-d" v-model="decorrenzaPerc" type="date" class="field" />
        </div>
        <p v-if="percError" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ percError }}</p>
        <p v-if="percOk" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-success shrink-0" />Percentuale salvata</p>
        <button type="button" :disabled="loadingPerc" class="btn-primary w-full disabled:opacity-40" @click="salvaDivisione(null)">
          {{ loadingPerc ? 'Salvataggio…' : 'Salva divisione di default' }}
        </button>

        <div class="border-t border-border pt-4 flex flex-col gap-3">
          <label for="im-cat" class="text-fg-muted text-[13px]">Divisione diversa per una categoria</label>
          <select id="im-cat" v-model="categoriaOverride" class="field" @change="caricaPercCategoria">
            <option value="">Scegli categoria…</option>
            <option v-for="c in categorieSpesa" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
          <template v-if="categoriaOverride">
            <p class="text-fg-muted text-[13px]">In vigore per questa categoria: tu {{ percCategoria }}%</p>
            <input v-model="percOverride" type="text" inputmode="decimal" placeholder="La tua quota (%)"
              aria-label="La tua quota per questa categoria (%)" class="field" />
            <button type="button" :disabled="loadingPerc" class="btn-secondary w-full disabled:opacity-40" @click="salvaDivisione(categoriaOverride)">
              Salva per questa categoria
            </button>
          </template>
        </div>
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
        <p class="text-fg-muted text-[14px]">Genera un codice da condividere. Valido 7 giorni.</p>
        <div v-if="codice" class="bg-surface-muted rounded-2xl px-4 py-3.5 flex justify-between items-center">
          <span class="font-display text-[24px] tracking-[0.25em]">{{ codice }}</span>
          <button type="button" class="text-fg-muted text-[14px] underline underline-offset-4" @click="copia">{{ copiato ? 'Copiato' : 'Copia' }}</button>
        </div>
        <button type="button" :disabled="loadingCodice" class="btn-primary w-full disabled:opacity-40" @click="generaCodice">
          {{ loadingCodice ? 'Generazione…' : codice ? 'Genera nuovo codice' : 'Genera codice' }}
        </button>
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

      <button type="button" class="text-fg-muted text-[14px] text-center underline underline-offset-4 py-6" @click="logout">
        Esci dall'account
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const router = useRouter()
const { household, members, loadHousehold } = useHousehold()
const { salvaReddito } = useRedditi()
const { suggerisciPercentuale, getPercentualeEffettiva, salvaPercentuale, getRedditiHousehold } = useDivisione()

// data locale (toISOString darebbe la data UTC)
const oggi = () => new Date().toLocaleDateString('sv-SE')
const parseNum = (v: string) => parseFloat(v.replace(',', '.').replace(/[^0-9.]/g, ''))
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

const impostazioneError = ref('')

// reddito
const redditiMap = ref<Record<string, number | null>>({})
const nuovoReddito = ref('')
const decorrenzaReddito = ref(oggi())
const redditoError = ref('')
const redditoOk = ref(false)
const loadingReddito = ref(false)

// divisione
const percAttuale = ref(50)
const miaPerc = ref('')
const decorrenzaPerc = ref(oggi())
const percError = ref('')
const percOk = ref(false)
const loadingPerc = ref(false)
const categorieSpesa = ref<any[]>([])
const categoriaOverride = ref('')
const percCategoria = ref(50)
const percOverride = ref('')

// spese fisse
const fisseError = ref('')

// risparmio
const risparmioMese = ref('')
const rispOk = ref(false)
const rispError = ref('')
const loadingRisp = ref(false)

// partita IVA / tasse
const impostePct = ref('')
const fiscaleAperto = ref(false)
const taxOk = ref(false)
const taxError = ref('')
const loadingTax = ref(false)
const pctSalvata = ref(0)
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

const suggerimento = computed(() =>
  miaId.value ? suggerisciPercentuale(redditiMap.value, miaId.value) : null
)

async function caricaRedditi() {
  if (!household.value || members.value.length < 2) return
  redditiMap.value = await getRedditiHousehold(
    household.value.id,
    members.value.map(m => m.user_id)
  )
}

async function caricaPercAttuale() {
  if (!household.value || !miaId.value) return
  const p = await getPercentualeEffettiva(household.value.id, miaId.value, null)
  percAttuale.value = p ?? 50 // coerente con il default 50/50 usato nel calcolo del saldo
}

async function caricaPercCategoria() {
  if (!household.value || !miaId.value || !categoriaOverride.value) return
  const p = await getPercentualeEffettiva(household.value.id, miaId.value, categoriaOverride.value)
  percCategoria.value = p ?? 50
}

// ---- spese fisse ----
async function toggleFissa(c: any) {
  fisseError.value = ''
  const nuovo = !c.fissa
  const { data, error } = await (supabase as any).from('categories')
    .update({ fissa: nuovo }).eq('id', c.id).select('id')
  if (error) { fisseError.value = error.message; return }
  if (!data?.length) { fisseError.value = 'Non sono riuscita a salvare: manca il permesso di modificare le categorie.'; return }
  c.fissa = nuovo
}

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
      .select('id, importo, iva, data').eq('household_id', hid).eq('chi_guadagna', miaId.value)
      .order('id').range(da, a)),
    leggiPagine((da, a) => (supabase as any).from('spese')
      .select('id, importo, data, categoria_id').eq('household_id', hid)
      .eq('pagatore_tipo', 'membro').eq('chi_paga', miaId.value)
      .order('id').range(da, a))
  ])
  mieEntrate.value = g
  mieSpese.value = s
}

async function caricaTasse() {
  if (!household.value || !miaId.value) return
  const { data: me } = await (supabase as any).from('household_members')
    .select('accantonamento_pct, risparmio_mensile')
    .eq('household_id', household.value.id).eq('user_id', miaId.value).maybeSingle()
  impostePct.value = me?.accantonamento_pct != null ? String(me.accantonamento_pct).replace('.', ',') : ''
  pctSalvata.value = Number(me?.accantonamento_pct) || 0
  risparmioMese.value = me?.risparmio_mensile != null ? String(me.risparmio_mensile).replace('.', ',') : ''
  await caricaMieiDati()
}

// il modulo fiscale è attivo se lo apri tu, se c'è già un'imposta o se hai entrate con IVA
const usaFiscale = computed(() =>
  fiscaleAperto.value || pctSalvata.value > 0 || mieEntrate.value.some((g: any) => Number(g.iva) > 0)
)

const fondo = computed(() => {
  if (!usaFiscale.value) return null
  const pct = parseNum(impostePct.value) || 0
  let iva = 0, imponibile = 0
  for (const r of mieEntrate.value) {
    const i = Number(r.iva) || 0
    iva += i
    imponibile += Number(r.importo) - i
  }
  const cat = categorieSpesa.value.find((c: any) => c.name === 'Tasse')
  const pagato = cat
    ? mieSpese.value.filter((s: any) => s.categoria_id === cat.id).reduce((t: number, r: any) => t + Number(r.importo), 0)
    : 0
  return { iva, imposte: imponibile * (pct / 100), pagato }
})

// ---- controllo di realismo del risparmio ----
const chiave = (d: string) => {
  const [y = 0, m = 1] = d.slice(0, 10).split('-').map(Number)
  return y * 12 + (m - 1)
}

const previsione = computed(() => {
  const adesso = new Date()
  const nowKey = adesso.getFullYear() * 12 + adesso.getMonth()
  let primo = Infinity
  for (const g of mieEntrate.value) primo = Math.min(primo, chiave(g.data))
  for (const s of mieSpese.value) primo = Math.min(primo, chiave(s.data))
  if (!isFinite(primo)) return null
  const da = Math.max(primo, nowKey - 3)
  const mesi = nowKey - da // mesi completi disponibili, al massimo 3
  if (mesi < 1) return null

  const pct = usaFiscale.value ? (parseNum(impostePct.value) || 0) : 0
  const catTasse = categorieSpesa.value.find((c: any) => c.name === 'Tasse')?.id
  const fisseIds = new Set(categorieSpesa.value.filter((c: any) => c.fissa).map((c: any) => c.id))

  let imponibile = 0, fisse = 0, variabile = 0
  for (const g of mieEntrate.value) {
    const k = chiave(g.data)
    if (k >= da && k < nowKey) imponibile += Number(g.importo) - (Number(g.iva) || 0)
  }
  for (const s of mieSpese.value) {
    const k = chiave(s.data)
    if (k < da || k >= nowKey) continue
    if (s.categoria_id === catTasse) continue // le tasse sono già nell'accantonamento
    if (fisseIds.has(s.categoria_id)) fisse += Number(s.importo)
    else variabile += Number(s.importo)
  }
  const entrate = (imponibile * (1 - pct / 100)) / mesi
  const f = fisse / mesi
  const v = variabile / mesi
  const target = parseNum(risparmioMese.value) || 0
  const margine = entrate - f - v - target
  const sostenibile = Math.max(0, Math.floor((entrate - f - v) / 10) * 10)
  const percTaglio = v > 0 ? (-margine / v) * 100 : 100
  const stato: 'ok' | 'taglia' | 'irreale' =
    margine >= 0 ? 'ok' : (v > 0 && -margine <= 0.25 * v) ? 'taglia' : 'irreale'
  return { mesi, entrate, fisse: f, variabile: v, target, margine, sostenibile, percTaglio, stato }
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

async function salvaRisparmio() {
  rispError.value = ''
  rispOk.value = false
  const risp = risparmioMese.value.trim() === '' ? null : parseNum(risparmioMese.value)
  if (risp !== null && (isNaN(risp) || risp < 0)) { rispError.value = 'Inserisci un importo valido'; return }
  loadingRisp.value = true
  const err = await aggiornaMembro({ risparmio_mensile: risp })
  loadingRisp.value = false
  if (err) { rispError.value = err; return }
  rispOk.value = true
}

async function salvaTasse() {
  taxError.value = ''
  taxOk.value = false
  const pct = impostePct.value.trim() === '' ? null : parseNum(impostePct.value)
  if (pct !== null && (isNaN(pct) || pct < 0 || pct > 100)) {
    taxError.value = 'La percentuale va da 0 a 100'
    return
  }
  loadingTax.value = true
  const err = await aggiornaMembro({ accantonamento_pct: pct })
  loadingTax.value = false
  if (err) { taxError.value = err; return }
  pctSalvata.value = pct ?? 0
  taxOk.value = true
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
    .select('id, name, icon, fissa')
    .eq('household_id', household.value?.id)
    .eq('type', 'spesa')
    .eq('is_hidden', false)
  categorieSpesa.value = cats || []

  await caricaRedditi()
  await caricaPercAttuale()
  await caricaTasse()
})

async function salvaImpostazioneHousehold(campi: Record<string, any>) {
  impostazioneError.value = ''
  const { error } = await (supabase as any)
    .from('households')
    .update(campi)
    .eq('id', household.value?.id)
  if (error) impostazioneError.value = error.message
  else await loadHousehold()
}

async function salvaMioReddito() {
  redditoError.value = ''
  redditoOk.value = false
  const importo = parseNum(nuovoReddito.value)
  if (!importo || importo <= 0) { redditoError.value = 'Importo non valido'; return }
  if (!miaId.value || !household.value) return
  loadingReddito.value = true
  try {
    await salvaReddito(household.value.id, miaId.value, importo, decorrenzaReddito.value)
    nuovoReddito.value = ''
    redditoOk.value = true
    await caricaRedditi()
  } catch (e: any) {
    redditoError.value = e.message
  }
  loadingReddito.value = false
}

async function salvaDivisione(categoriaId: string | null) {
  percError.value = ''
  percOk.value = false
  const valore = parseNum(categoriaId ? percOverride.value : miaPerc.value)
  if (isNaN(valore) || valore < 0 || valore > 100) { percError.value = 'Inserisci una percentuale tra 0 e 100'; return }
  if (!miaId.value || !partner.value || !household.value) return
  loadingPerc.value = true
  try {
    // due righe con la stessa decorrenza: la tua quota e il complemento per il partner
    await salvaPercentuale(household.value.id, miaId.value, valore, categoriaId, decorrenzaPerc.value)
    await salvaPercentuale(household.value.id, partner.value.user_id, Math.round((100 - valore) * 10) / 10, categoriaId, decorrenzaPerc.value)
    percOk.value = true
    if (categoriaId) { percOverride.value = ''; await caricaPercCategoria() }
    else { miaPerc.value = ''; await caricaPercAttuale() }
  } catch (e: any) {
    percError.value = e.message
  }
  loadingPerc.value = false
}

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