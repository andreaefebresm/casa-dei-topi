<template>
  <div class="min-h-screen app-bg text-ink font-sans pb-40">
    <div class="flex flex-col gap-[3px] px-2 pt-4">

      <AppHeader title="Impostazioni" indietro="/" :avatar="false" />

      <!-- profilo -->
      <section class="card rounded-xl p-5 flex flex-col gap-4">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">Il tuo profilo</div>
        <div class="flex items-center gap-4">
          <div
            class="w-12 h-12 rounded-full bg-avatar text-paper flex items-center justify-center font-display text-[20px] shrink-0">
            {{ mioDisplayName?.charAt(0)?.toUpperCase() || '?' }}
          </div>
          <div class="flex-1 min-w-0">
            <div>{{ mioDisplayName }}</div>
            <div class="text-mute text-[13px] truncate">{{ session?.user?.email }}</div>
          </div>
        </div>
        <div>
          <label for="im-nome" class="text-mute text-[13px] block mb-2">Il tuo nome nell'app</label>
          <input id="im-nome" v-model="nuovoDisplayName" type="text" :placeholder="mioDisplayName || 'es. Bini'"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
        </div>
        <p v-if="displayNameOk" class="text-[14px] flex items-center gap-2"><span
            class="h-2 w-2 rounded-full bg-ink shrink-0" />Nome aggiornato</p>
        <p v-if="displayNameError" class="text-[14px] flex items-center gap-2"><span
            class="h-2 w-2 rounded-full bg-over shrink-0" />{{ displayNameError }}</p>
        <button type="button" :disabled="loadingDisplayName"
          class="h-14 rounded-full bg-primary text-primary-fg text-[14px] uppercase tracking-[0.08em] disabled:opacity-40"
          @click="aggiornaDisplayName">
          {{ loadingDisplayName ? 'Salvataggio…' : 'Aggiorna nome' }}
        </button>
      </section>

      <!-- household -->
      <section class="card rounded-xl p-5 flex flex-col gap-4">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">Household</div>
        <div>
          <label for="im-casa" class="text-mute text-[13px] block mb-2">Nome</label>
          <input id="im-casa" v-model="nomeHousehold" type="text" :placeholder="household?.name"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
        </div>
        <p v-if="householdOk" class="text-[14px] flex items-center gap-2"><span
            class="h-2 w-2 rounded-full bg-ink shrink-0" />Nome aggiornato</p>
        <p v-if="householdError" class="text-[14px] flex items-center gap-2"><span
            class="h-2 w-2 rounded-full bg-over shrink-0" />{{ householdError }}</p>
        <button type="button" :disabled="loadingHousehold"
          class="h-14 rounded-full bg-primary text-primary-fg text-[14px] uppercase tracking-[0.08em] disabled:opacity-40"
          @click="aggiornaHousehold">
          {{ loadingHousehold ? 'Salvataggio…' : 'Aggiorna nome household' }}
        </button>
      </section>

      <!-- budget -->
      <NuxtLink to="/budget" class="card rounded-xl px-5 py-5 flex items-center gap-4">
        <div class="flex-1 min-w-0">
          <div class="font-label text-[13px] uppercase tracking-[0.04em]">Budget</div>
          <div class="text-mute text-[14px] mt-2">Quanto spendere per ogni categoria, tuo e comune</div>
        </div>
        <span class="h-10 w-10 rounded-full bg-paper flex items-center justify-center shrink-0" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
            stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </NuxtLink>

      <NuxtLink to="/ricorrenti" class="card p-5 flex items-center justify-between">
        <span>Spese ricorrenti</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </NuxtLink>

      <!-- tasse e risparmio -->
      <section class="card rounded-xl p-5 flex flex-col gap-4">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">Tasse e risparmio</div>
        <p class="text-mute text-[14px]">
          Serve a calcolare quanto puoi spendere davvero. L'IVA e una parte dell'imponibile non sono soldi tuoi.
        </p>

        <div>
          <label for="im-imposte" class="text-mute text-[13px] block mb-2">Imposte sull'imponibile (IRPEF + INPS), in
            %</label>
          <input id="im-imposte" v-model="impostePct" type="text" inputmode="decimal" placeholder="es. 25"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
          <p class="text-mute text-[13px] mt-2">Chiedi a Fiscozen la percentuale prevista per quest'anno.</p>
        </div>

        <div>
          <label for="im-risp" class="text-mute text-[13px] block mb-2">Quanto vuoi mettere da parte ogni mese
            (€)</label>
          <input id="im-risp" v-model="risparmioMese" type="text" inputmode="decimal" placeholder="es. 400"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
        </div>

        <p v-if="taxError" class="text-[14px] flex items-center gap-2"><span
            class="h-2 w-2 rounded-full bg-over shrink-0" />{{ taxError }}</p>
        <p v-if="taxOk" class="text-[14px] flex items-center gap-2"><span
            class="h-2 w-2 rounded-full bg-ink shrink-0" />Salvato</p>
        <button type="button" :disabled="loadingTax"
          class="h-14 rounded-full bg-primary text-primary-fg text-[14px] uppercase tracking-[0.08em] disabled:opacity-40"
          @click="salvaTasse">
          {{ loadingTax ? 'Salvataggio…' : 'Salva' }}
        </button>

        <div v-if="fondo" class="border-t border-line pt-4 flex flex-col gap-2 text-[14px]">
          <div class="font-label text-[13px] uppercase tracking-[0.04em] mb-1">Fondo tasse</div>
          <div class="flex justify-between"><span class="text-mute">IVA incassata</span><span>{{ eur(fondo.iva)
              }}</span></div>
          <div class="flex justify-between"><span class="text-mute">Imposte accantonate</span><span>{{
            eur(fondo.imposte) }}</span></div>
          <div class="flex justify-between"><span class="text-mute">Pagato in Tasse</span><span>{{ eur(fondo.pagato)
              }}</span></div>
          <div class="flex justify-between items-center border-t border-line pt-3 mt-1">
            <span>Fondo</span>
            <span class="font-display text-[22px]">{{ eur(fondo.iva + fondo.imposte - fondo.pagato) }}</span>
          </div>
          <p v-if="fondo.iva === 0" class="text-mute text-[13px]">Nessuna entrata ha l'IVA indicata: il Fondo non è
            affidabile.</p>
          <p class="text-mute text-[13px]">Calcolato su tutte le tue entrate registrate. Se è negativo, hai pagato più
            di quanto avevi messo da parte.</p>
        </div>
      </section>

      <!-- come gestite le spese -->
      <section v-if="members.length > 1" class="card rounded-xl p-5 flex flex-col gap-5">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">Come gestite le spese</div>

        <div>
          <div class="text-mute text-[13px] mb-2">Avete un conto in comune?</div>
          <div class="grid grid-cols-2 gap-[3px]">
            <button type="button"
              :class="household?.has_conto_comune ? 'bg-primary text-primary-fg' : 'bg-paper text-ink'"
              class="rounded-full py-3 text-[14px]"
              @click="salvaImpostazioneHousehold({ has_conto_comune: true })">Sì</button>
            <button type="button"
              :class="!household?.has_conto_comune ? 'bg-primary text-primary-fg' : 'bg-paper text-ink'"
              class="rounded-full py-3 text-[14px]"
              @click="salvaImpostazioneHousehold({ has_conto_comune: false })">No</button>
          </div>
        </div>

        <div>
          <div class="text-mute text-[13px] mb-2">Spese private: il partner le vede?</div>
          <div class="grid grid-cols-2 gap-[3px]">
            <button type="button"
              :class="household?.visibilita_spese_private === 'visibile' ? 'bg-primary text-primary-fg' : 'bg-paper text-ink'"
              class="rounded-full py-3 text-[14px]"
              @click="salvaImpostazioneHousehold({ visibilita_spese_private: 'visibile' })">Visibili</button>
            <button type="button"
              :class="household?.visibilita_spese_private === 'nascosta' ? 'bg-primary text-primary-fg' : 'bg-paper text-ink'"
              class="rounded-full py-3 text-[14px]"
              @click="salvaImpostazioneHousehold({ visibilita_spese_private: 'nascosta' })">Nascoste</button>
          </div>
          <p class="text-mute text-[13px] mt-2">Vale per entrambi.</p>
        </div>
        <p v-if="impostazioneError" class="text-[14px] flex items-center gap-2"><span
            class="h-2 w-2 rounded-full bg-over shrink-0" />{{ impostazioneError }}</p>
      </section>

      <!-- reddito -->
      <section v-if="members.length > 1" class="card rounded-xl p-5 flex flex-col gap-4">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">Reddito</div>
        <p class="text-mute text-[14px]">Visibile a entrambi. Serve solo a suggerire la percentuale di divisione.</p>
        <div v-if="partner" class="flex justify-between text-[14px]">
          <span class="text-mute">{{ partner.display_name }}</span>
          <span>{{ redditiMap[partner.user_id] != null ? '€' + redditiMap[partner.user_id] : 'non inserito' }}</span>
        </div>
        <div class="flex justify-between text-[14px]">
          <span class="text-mute">{{ mioDisplayName }} (tu)</span>
          <span>{{ miaId && redditiMap[miaId] != null ? '€' + redditiMap[miaId] : 'non inserito' }}</span>
        </div>
        <div>
          <label for="im-red" class="text-mute text-[13px] block mb-2">Nuovo reddito mensile</label>
          <input id="im-red" v-model="nuovoReddito" type="text" inputmode="decimal" placeholder="es. 1800"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
        </div>
        <div>
          <label for="im-red-d" class="text-mute text-[13px] block mb-2">In vigore dal</label>
          <input id="im-red-d" v-model="decorrenzaReddito" type="date"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink outline-none border border-transparent focus:border-ink" />
        </div>
        <p v-if="redditoError" class="text-[14px] flex items-center gap-2"><span
            class="h-2 w-2 rounded-full bg-over shrink-0" />{{ redditoError }}</p>
        <p v-if="redditoOk" class="text-[14px] flex items-center gap-2"><span
            class="h-2 w-2 rounded-full bg-ink shrink-0" />Reddito salvato</p>
        <button type="button" :disabled="loadingReddito"
          class="h-14 rounded-full bg-primary text-primary-fg text-[14px] uppercase tracking-[0.08em] disabled:opacity-40"
          @click="salvaMioReddito">
          {{ loadingReddito ? 'Salvataggio…' : 'Salva reddito' }}
        </button>
      </section>

      <!-- divisione -->
      <section v-if="members.length === 2" class="card rounded-xl p-5 flex flex-col gap-4">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">Divisione spese condivise</div>
        <div class="flex justify-between gap-3 text-[14px]">
          <span class="text-mute">In vigore ora</span>
          <span class="text-right">
            {{ mioDisplayName }} {{ percAttuale }}% · {{ partner?.display_name }} {{ Math.round((100 - percAttuale) *
            10) / 10 }}%
          </span>
        </div>
        <div v-if="suggerimento !== null"
          class="bg-paper rounded-2xl px-4 py-3 text-[14px] flex justify-between items-center gap-3">
          <span class="text-mute">In base ai redditi: tu {{ suggerimento }}%</span>
          <button type="button" class="shrink-0 underline underline-offset-4"
            @click="miaPerc = String(suggerimento)">Usa</button>
        </div>
        <p v-else class="text-mute text-[13px]">Il suggerimento appare quando entrambi avete inserito il reddito.</p>

        <div>
          <label for="im-perc" class="text-mute text-[13px] block mb-2">La tua quota (%)</label>
          <input id="im-perc" v-model="miaPerc" type="text" inputmode="decimal" placeholder="es. 50"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
        </div>
        <div>
          <label for="im-perc-d" class="text-mute text-[13px] block mb-2">In vigore dal (non retroattivo)</label>
          <input id="im-perc-d" v-model="decorrenzaPerc" type="date"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink outline-none border border-transparent focus:border-ink" />
        </div>
        <p v-if="percError" class="text-[14px] flex items-center gap-2"><span
            class="h-2 w-2 rounded-full bg-over shrink-0" />{{ percError }}</p>
        <p v-if="percOk" class="text-[14px] flex items-center gap-2"><span
            class="h-2 w-2 rounded-full bg-ink shrink-0" />Percentuale salvata</p>
        <button type="button" :disabled="loadingPerc"
          class="h-14 rounded-full bg-primary text-primary-fg text-[14px] uppercase tracking-[0.08em] disabled:opacity-40"
          @click="salvaDivisione(null)">
          {{ loadingPerc ? 'Salvataggio…' : 'Salva divisione di default' }}
        </button>

        <div class="border-t border-line pt-4 flex flex-col gap-3">
          <label for="im-cat" class="text-mute text-[13px]">Divisione diversa per una categoria</label>
          <select id="im-cat" v-model="categoriaOverride" @change="caricaPercCategoria"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink outline-none border border-transparent focus:border-ink">
            <option value="">Scegli categoria…</option>
            <option v-for="c in categorieSpesa" :key="c.id" :value="c.id">{{ c.icon }} {{ c.name }}</option>
          </select>
          <template v-if="categoriaOverride">
            <p class="text-mute text-[13px]">In vigore per questa categoria: tu {{ percCategoria }}%</p>
            <input v-model="percOverride" type="text" inputmode="decimal" placeholder="La tua quota (%)"
              aria-label="La tua quota per questa categoria (%)"
              class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
            <button type="button" :disabled="loadingPerc"
              class="h-14 rounded-full bg-paper text-ink text-[14px] uppercase tracking-[0.08em] disabled:opacity-40"
              @click="salvaDivisione(categoriaOverride)">
              Salva per questa categoria
            </button>
          </template>
        </div>
      </section>

      <!-- membri -->
      <section class="card rounded-xl px-5 pt-5 pb-2">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">Membri</div>
        <div v-for="(m, i) in members" :key="m.user_id" class="flex items-center justify-between py-3.5"
          :class="i < members.length - 1 ? 'border-b border-line' : ''">
          <div class="flex items-center gap-3 min-w-0">
            <div
              class="w-9 h-9 rounded-full bg-avatar text-paper flex items-center justify-center font-display shrink-0">
              {{ m.display_name?.charAt(0)?.toUpperCase() }}
            </div>
            <span class="truncate">{{ m.display_name }}</span>
          </div>
          <span class="font-label text-[11px] uppercase tracking-[0.04em] text-mute shrink-0">{{ m.role }}</span>
        </div>
      </section>

      <!-- invita -->
      <section class="card rounded-xl p-5 flex flex-col gap-4">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">Invita qualcuno</div>
        <p class="text-mute text-[14px]">Genera un codice da condividere. Valido 7 giorni.</p>
        <div v-if="codice" class="bg-paper rounded-2xl px-4 py-3.5 flex justify-between items-center">
          <span class="font-display text-[24px] tracking-[0.25em]">{{ codice }}</span>
          <button type="button" class="text-mute text-[14px] underline underline-offset-4" @click="copia">{{ copiato ?
            'Copiato' : 'Copia' }}</button>
        </div>
        <button type="button" :disabled="loadingCodice"
          class="h-14 rounded-full bg-primary text-primary-fg text-[14px] uppercase tracking-[0.08em] disabled:opacity-40"
          @click="generaCodice">
          {{ loadingCodice ? 'Generazione…' : codice ? 'Genera nuovo codice' : 'Genera codice' }}
        </button>
      </section>

      <ThemeSwitch />

      <!-- password -->
      <section class="card rounded-xl p-5 flex flex-col gap-4">
        <div class="font-label text-[13px] uppercase tracking-[0.04em]">Cambia password</div>
        <div>
          <label for="im-pw" class="text-mute text-[13px] block mb-2">Nuova password</label>
          <input id="im-pw" v-model="nuovaPassword" type="password" placeholder="••••••••" autocomplete="new-password"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
        </div>
        <div>
          <label for="im-pw2" class="text-mute text-[13px] block mb-2">Conferma nuova password</label>
          <input id="im-pw2" v-model="confermaPassword" type="password" placeholder="••••••••"
            autocomplete="new-password"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
        </div>
        <p v-if="passwordError" class="text-[14px] flex items-center gap-2"><span
            class="h-2 w-2 rounded-full bg-over shrink-0" />{{ passwordError }}</p>
        <p v-if="passwordOk" class="text-[14px] flex items-center gap-2"><span
            class="h-2 w-2 rounded-full bg-ink shrink-0" />Password aggiornata</p>
        <button type="button" :disabled="loadingPassword"
          class="h-14 rounded-full bg-primary text-primary-fg text-[14px] uppercase tracking-[0.08em] disabled:opacity-40"
          @click="cambiaPassword">
          {{ loadingPassword ? 'Aggiornamento…' : 'Aggiorna password' }}
        </button>
      </section>

      <button type="button" class="text-mute text-[14px] text-center underline underline-offset-4 py-6" @click="logout">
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

// tasse e risparmio
const impostePct = ref('')
const risparmioMese = ref('')
const taxOk = ref(false)
const taxError = ref('')
const loadingTax = ref(false)
const fondo = ref<{ iva: number; imposte: number; pagato: number } | null>(null)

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

// ---- tasse e risparmio ----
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

async function calcolaFondo() {
  const hid = household.value?.id
  if (!hid || !miaId.value) return
  const pct = parseNum(impostePct.value) || 0

  const g = await leggiPagine((da, a) => (supabase as any).from('guadagni')
    .select('id, importo, iva').eq('household_id', hid).eq('chi_guadagna', miaId.value)
    .order('id').range(da, a))

  let iva = 0, imponibile = 0
  for (const r of g) {
    const i = Number(r.iva) || 0
    iva += i
    imponibile += Number(r.importo) - i
  }

  const cat = categorieSpesa.value.find((c: any) => c.name === 'Tasse')
  let pagato = 0
  if (cat) {
    const s = await leggiPagine((da, a) => (supabase as any).from('spese')
      .select('id, importo').eq('household_id', hid).eq('chi_paga', miaId.value)
      .eq('categoria_id', cat.id).order('id').range(da, a))
    pagato = s.reduce((t: number, r: any) => t + Number(r.importo), 0)
  }

  fondo.value = { iva, imposte: imponibile * (pct / 100), pagato }
}

async function caricaTasse() {
  if (!household.value || !miaId.value) return
  const { data: me } = await (supabase as any).from('household_members')
    .select('accantonamento_pct, risparmio_mensile')
    .eq('household_id', household.value.id).eq('user_id', miaId.value).maybeSingle()
  impostePct.value = me?.accantonamento_pct != null ? String(me.accantonamento_pct).replace('.', ',') : ''
  risparmioMese.value = me?.risparmio_mensile != null ? String(me.risparmio_mensile).replace('.', ',') : ''
  await calcolaFondo()
}

async function salvaTasse() {
  taxError.value = ''
  taxOk.value = false
  const pct = impostePct.value.trim() === '' ? null : parseNum(impostePct.value)
  const risp = risparmioMese.value.trim() === '' ? null : parseNum(risparmioMese.value)
  if ((pct !== null && (isNaN(pct) || pct < 0 || pct > 100)) || (risp !== null && (isNaN(risp) || risp < 0))) {
    taxError.value = 'Controlla i valori: la percentuale va da 0 a 100'
    return
  }
  loadingTax.value = true
  const { data, error } = await (supabase as any).from('household_members')
    .update({ accantonamento_pct: pct, risparmio_mensile: risp })
    .eq('household_id', household.value.id).eq('user_id', miaId.value)
    .select('user_id')
  loadingTax.value = false
  if (error) { taxError.value = error.message; return }
  if (!data?.length) { taxError.value = 'Non sono riuscita a salvare'; return }
  taxOk.value = true
  await calcolaFondo()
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
    .select('id, name, icon')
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
