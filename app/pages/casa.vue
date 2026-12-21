<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">
    <div class="flex flex-col gap-3 px-3 pt-4">
      <AppHeader :title="members.length === 1 ? 'La tua casa' : 'La vostra casa'" indietro="/noi" :avatar="false" />

      <template v-if="pronto">
        <!-- invita: solo finché sei da sola o da solo, l'app è per due -->
        <section v-if="members.length === 1" class="blocco-lilac flex flex-col gap-4">
          <p class="text-[15px]">Invita il partner: con il codice entra nella tua casa. Vale 7 giorni.</p>
          <div v-if="codice" class="bg-white/60 rounded-2xl px-4 py-3.5 flex justify-between items-center">
            <span class="font-display text-[24px] tracking-[0.25em]">{{ codice }}</span>
            <button type="button" class="text-[14px] underline underline-offset-4" @click="copia">{{ copiato ? 'Copiato' : 'Copia' }}</button>
          </div>
          <p v-if="erroreCodice" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ erroreCodice }}</p>
          <button type="button" :disabled="salvando" class="btn bg-on-acc text-white h-14 disabled:opacity-40" @click="generaCodice">
            {{ codice ? 'Genera nuovo codice' : 'Genera codice' }}
          </button>
        </section>

        <RichiestaVisibili :mio-id="mioId" />

        <section class="card px-5">
          <RigaImpostazione nome="Nome" :valore="household?.name" @click="apri('nome')" />
        </section>

        <section class="card px-5 pt-5 pb-2">
          <div class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted">Persone</div>
          <div v-for="m in members" :key="m.user_id" class="flex items-center gap-3 py-3.5 border-b border-border last:border-b-0">
            <div class="w-9 h-9 rounded-full bg-primary text-primary-fg flex items-center justify-center font-display shrink-0" aria-hidden="true">
              {{ m.display_name?.charAt(0)?.toUpperCase() }}
            </div>
            <span class="truncate">{{ m.display_name }}</span>
          </div>
        </section>

        <template v-if="members.length === 2">
          <h2 class="titolo text-[30px] px-1 pt-3">Regole</h2>
          <section class="card px-5">
            <RigaImpostazione nome="Divisione delle condivise" :valore="`${fmtPct(percMia)} / ${fmtPct(100 - percMia)}`" @click="apri('divisione')" />
          </section>
          <section class="card p-5 flex flex-col gap-5">
            <div>
              <div class="mb-2">Spese private dell'altro</div>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" :aria-pressed="household?.visibilita_spese_private === 'visibile'"
                :class="household?.visibilita_spese_private === 'visibile' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
                class="rounded-full py-3 text-[14px] font-medium" @click="chiedi({ visibilita_spese_private: 'visibile' })">Visibili</button>
              <button type="button" :aria-pressed="household?.visibilita_spese_private === 'nascosta'"
                :class="household?.visibilita_spese_private === 'nascosta' ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
                class="rounded-full py-3 text-[14px] font-medium" @click="chiedi({ visibilita_spese_private: 'nascosta' })">Nascoste</button>
            </div>
            <div v-if="inAttesa" class="mt-3 flex items-center justify-between gap-3 text-[13px]">
              <span class="text-fg-muted">Hai proposto di renderle visibili. Aspetta il sì di {{ altroNome }}.</span>
              <button type="button" :disabled="salvando" class="underline underline-offset-4 shrink-0" @click="ritira">Ritira</button>
            </div>
            <p v-if="erroreRitira" class="mt-2 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ erroreRitira }}</p>
            </div>
            <div>
              <div class="mb-2">Conto in comune</div>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" :aria-pressed="!!household?.has_conto_comune"
                :class="!!household?.has_conto_comune ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
                class="rounded-full py-3 text-[14px] font-medium" @click="chiedi({ has_conto_comune: true })">Sì</button>
              <button type="button" :aria-pressed="!household?.has_conto_comune"
                :class="!household?.has_conto_comune ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'"
                class="rounded-full py-3 text-[14px] font-medium" @click="chiedi({ has_conto_comune: false })">No</button>
            </div>
            </div>
            <p class="text-[13px] text-fg-muted -mt-2">Valgono per tutti e due.</p>
          </section>
        </template>
      </template>
    </div>

    <BottomSheet :open="sheet === 'nome'" title="Nome della casa" @close="chiudi">
      <form @submit.prevent="salvaNome">
        <input v-model="fTesto" type="text" maxlength="40" aria-label="Nome della casa" class="field" />
        <p v-if="errore" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errore }}</p>
        <button type="submit" :disabled="salvando" class="btn-primary h-14 w-full mt-4">{{ salvando ? 'Salvo…' : 'Salva' }}</button>
      </form>
    </BottomSheet>

    <!-- divisione -->
    <BottomSheet :open="sheet === 'divisione'" title="Divisione" @close="chiudi">
      <div class="grid grid-cols-3 gap-2 mb-4">
        <button v-for="p in [50, 60, 40]" :key="p" type="button" class="rounded-full py-3 text-[14px] font-medium"
          :class="fTesto === String(p) ? 'bg-primary text-primary-fg' : 'bg-surface-muted text-fg'" @click="fTesto = String(p)">
          {{ p }} / {{ 100 - p }}
        </button>
      </div>
      <label for="ca-perc" class="font-label text-[12px] uppercase tracking-[0.06em] text-fg-muted block mb-2">La tua quota (%)</label>
      <input id="ca-perc" v-model="fTesto" type="text" inputmode="decimal" placeholder="50" class="field" />
      <p class="mt-2 text-[13px] text-fg-muted">Da oggi in poi. {{ altroNome }}: {{ fmtPct(100 - (leggiImporto(fTesto) || 0)) }}%</p>
      <p v-if="errore" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errore }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-4" @click="salvaDivisione">{{ salvando ? 'Salvo…' : 'Salva' }}</button>
    </BottomSheet>

    <!-- privacy e conto comune: si conferma, perché cambia anche per l'altra persona -->
    <BottomSheet :open="sheet === 'conferma'" :title="regola.visibilita_spese_private === 'visibile' ? 'Serve il sì di entrambi' : 'Cambia per tutti e due'" @close="chiudi">
      <p class="text-[15px]">{{ testoConferma }}</p>
      <p v-if="errore" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errore }}</p>
      <button type="button" :disabled="salvando" class="btn-primary h-14 w-full mt-5" @click="confermaRegola">{{ salvando ? 'Salvo…' : regola.visibilita_spese_private === 'visibile' ? `Chiedi a ${altroNome}` : 'Conferma' }}</button>
    </BottomSheet>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient() as any
const { household, members, loadHousehold } = useHousehold()
const { chiediVisibili, annullaVisibili, nascondiPrivate } = useVisibilita()
const { getPercentualeEffettiva, salvaPercentuale } = useDivisione()

const oggiStr = () => new Date().toLocaleDateString('sv-SE')
const fmtPct = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',')

const pronto = ref(false)
const mioId = ref('')
const percMia = ref(50)
const altro = computed(() => members.value.find((m: any) => m.user_id !== mioId.value))
const altroNome = computed(() => altro.value?.display_name || 'il partner')

async function carica() {
  percMia.value = (await getPercentualeEffettiva(household.value.id, mioId.value, null)) ?? 50
}

onMounted(async () => {
  await loadHousehold()
  const { data: { session } } = await supabase.auth.getSession()
  mioId.value = session?.user?.id || ''
  if (household.value && members.value.length === 2) await carica()
  pronto.value = true
})

// ---------- fogli ----------
type Regola = { visibilita_spese_private?: 'visibile' | 'nascosta'; has_conto_comune?: boolean }
const sheet = ref<null | 'nome' | 'divisione' | 'conferma'>(null)
const salvando = ref(false)
const errore = ref('')
const fTesto = ref('')
const regola = ref<Regola>({})

function apri(s: 'nome' | 'divisione') {
  errore.value = ''
  fTesto.value = s === 'nome' ? household.value?.name || '' : fmtPct(percMia.value)
  sheet.value = s
}
function chiudi() { sheet.value = null }

// restituisce l'errore, o '' se è andata bene
async function salvaHousehold(campi: Record<string, any>): Promise<string> {
  salvando.value = true
  const { data, error } = await supabase.from('households').update(campi).eq('id', household.value?.id).select('id')
  salvando.value = false
  if (error || !data?.length) return error?.message || 'Non sono riuscita a salvare'
  await loadHousehold()
  return ''
}

async function salvaNome() {
  const name = fTesto.value.trim()
  errore.value = name ? await salvaHousehold({ name }) : 'Scrivi un nome'
  if (!errore.value) chiudi()
}

function chiedi(r: Regola) {
  const [campo, valore] = Object.entries(r)[0]!
  const attuale = campo === 'has_conto_comune' ? !!household.value?.has_conto_comune : household.value?.[campo]
  if (attuale === valore) return
  // la mia richiesta è già partita, o c'è quella dell'altra persona a cui rispondere in alto
  if (valore === 'visibile' && household.value?.visibili_chiesto_da) return
  errore.value = ''
  regola.value = r
  sheet.value = 'conferma'
}
const testoConferma = computed(() => {
  const r = regola.value
  if (r.visibilita_spese_private === 'visibile') return `Chiedo a ${altroNome.value} se è d'accordo. Con il suo sì ognuno vedrà le spese private e le entrate dell'altra persona, anche quelle già registrate. Fino ad allora restano nascoste.`
  if (r.visibilita_spese_private === 'nascosta') return `Tu e ${altroNome.value} non vedrete più le spese private e le entrate dell'altra persona, anche quelle già registrate. Restano visibili le spese che uno paga per l'altro, perché contano nell'equilibrio.`
  if (r.has_conto_comune) return 'In Aggiungi potrete scegliere il conto comune per pagare le spese condivise.'
  return 'Il conto comune sparisce da Aggiungi e da Noi. Le spese già registrate restano.'
})
async function confermaRegola() {
  const v = regola.value.visibilita_spese_private
  if (!v) errore.value = await salvaHousehold(regola.value)
  else {
    salvando.value = true
    errore.value = v === 'visibile' ? await chiediVisibili() : await nascondiPrivate()
    salvando.value = false
  }
  if (!errore.value) chiudi()
}

const inAttesa = computed(() => !!mioId.value && household.value?.visibili_chiesto_da === mioId.value)
const erroreRitira = ref('')
async function ritira() {
  salvando.value = true
  erroreRitira.value = await annullaVisibili()
  salvando.value = false
}

async function salvaDivisione() {
  errore.value = ''
  const v = leggiImporto(fTesto.value)
  if (isNaN(v) || v < 0 || v > 100) { errore.value = 'Scrivi un numero tra 0 e 100'; return }
  if (!altro.value) return
  salvando.value = true
  try {
    // due righe con la stessa data: la tua quota e quella dell'altro
    await salvaPercentuale(household.value.id, mioId.value, v, null, oggiStr())
    await salvaPercentuale(household.value.id, altro.value.user_id, Math.round((100 - v) * 10) / 10, null, oggiStr())
  } catch (e: any) {
    errore.value = e.message
    salvando.value = false
    return
  }
  salvando.value = false
  chiudi()
  await carica()
}

// ---------- invito ----------
const codice = ref('')
const copiato = ref(false)
const erroreCodice = ref('')

async function generaCodice() {
  erroreCodice.value = ''
  salvando.value = true
  const { data, error } = await supabase.rpc('create_invite', { p_household_id: household.value.id })
  salvando.value = false
  if (error || !data) { erroreCodice.value = error?.message || 'Non sono riuscita a creare il codice'; return }
  codice.value = data
}

async function copia() {
  await navigator.clipboard.writeText(codice.value)
  copiato.value = true
  setTimeout(() => { copiato.value = false }, 2000)
}
</script>
