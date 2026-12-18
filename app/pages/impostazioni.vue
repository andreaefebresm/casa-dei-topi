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
      <section class="card p-5 flex flex-col gap-4">
        <div class="flex items-center justify-between gap-3">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Partita IVA e tasse</div>
          <button v-if="!usaFiscale" type="button" class="text-[14px] underline underline-offset-4" @click="fiscaleAperto = true">Ho la partita IVA</button>
        </div>

        <template v-if="usaFiscale">
          <div>
            <label for="im-imposte" class="text-fg-muted text-[13px] block mb-2">Imposte sull'imponibile (IRPEF + INPS), in %</label>
            <input id="im-imposte" v-model="impostePct" type="text" inputmode="decimal" placeholder="es. 25" class="field" />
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
            <p class="text-fg-muted text-[13px]">Stima, non consulenza fiscale.<template v-if="fondo.iva === 0"> Nessuna entrata con IVA.</template></p>
          </div>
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

      <!-- spese fisse -->
      <section class="card p-5 flex flex-col gap-4">
        <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Spese fisse</div>
        <div class="flex flex-wrap gap-2">
          <button v-for="c in categorieSpesa" :key="c.id" type="button" :aria-pressed="!!c.fissa"
            :class="c.fissa ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
            class="rounded-full pl-1.5 pr-4 py-1.5 text-[14px] inline-flex items-center gap-2" @click="toggleFissa(c)"><span class="chip-ico"><IconaCategoria :nome="c.name" :emoji="c.icon" :entrata="false" :size="28" /></span>{{ c.name }}</button>
        </div>
        <p v-if="fisseError" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ fisseError }}</p>
      </section>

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



const categorieSpesa = ref<any[]>([])

// spese fisse
const fisseError = ref('')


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
    .select('accantonamento_pct')
    .eq('household_id', household.value.id).eq('user_id', miaId.value).maybeSingle()
  impostePct.value = me?.accantonamento_pct != null ? String(me.accantonamento_pct).replace('.', ',') : ''
  pctSalvata.value = Number(me?.accantonamento_pct) || 0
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