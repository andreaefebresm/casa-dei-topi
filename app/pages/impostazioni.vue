<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">
    <div class="flex flex-col gap-3 px-3 pt-4">
      <AppHeader title="Impostazioni" indietro="/" :avatar="false" />

      <h2 class="titolo text-[30px] px-1 pt-3">Tu</h2>
      <section class="card px-5">
        <RigaImpostazione nome="Nome" :valore="mioNome" @click="apri('nome')" />
        <RigaImpostazione nome="Partita IVA" :valore="partitaIva" to="/partita-iva" />
        <RigaImpostazione nome="Password" @click="apri('password')" />
      </section>
      <ThemeSwitch />

      <h2 class="titolo text-[30px] px-1 pt-3">Voi</h2>
      <section class="card px-5">
        <RigaImpostazione v-if="members.length === 1" nome="Invita il partner" to="/casa" />
        <RigaImpostazione v-else nome="La vostra casa" :valore="household?.name" to="/casa" />
      </section>

      <h2 class="titolo text-[30px] px-1 pt-3">Movimenti</h2>
      <section class="card px-5">
        <RigaImpostazione nome="Categorie" to="/categorie" />
        <RigaImpostazione nome="Ricorrenti" to="/ricorrenti" />
      </section>

      <div class="text-center py-6">
        <button type="button" class="text-fg-muted text-[14px] underline underline-offset-4" @click="logout">Esci dall'account</button>
        <p class="text-fg-muted text-[13px] mt-2 truncate">{{ email }}</p>
      </div>
    </div>

    <BottomSheet :open="sheet === 'nome'" title="Il tuo nome" @close="chiudi">
      <form @submit.prevent="salvaNome">
        <label for="im-nome" class="text-fg-muted text-[13px] block mb-2">Come ti chiami nell'app</label>
        <input id="im-nome" v-model="fNome" type="text" maxlength="40" class="field" />
        <p v-if="errore" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errore }}</p>
        <button type="submit" :disabled="salvando" class="btn-primary h-14 w-full mt-4">{{ salvando ? 'Salvo…' : 'Salva' }}</button>
      </form>
    </BottomSheet>

    <BottomSheet :open="sheet === 'password'" title="Password" @close="chiudi">
      <p v-if="passwordOk" class="text-[15px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-success shrink-0" />Password aggiornata</p>
      <form v-else @submit.prevent="salvaPassword">
        <label for="im-pw" class="text-fg-muted text-[13px] block mb-2">Nuova password</label>
        <input id="im-pw" v-model="fPassword" type="password" autocomplete="new-password" class="field" />
        <label for="im-pw2" class="text-fg-muted text-[13px] block mt-4 mb-2">Conferma nuova password</label>
        <input id="im-pw2" v-model="fConferma" type="password" autocomplete="new-password" class="field" />
        <p v-if="errore" class="mt-3 text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errore }}</p>
        <button type="submit" :disabled="salvando" class="btn-primary h-14 w-full mt-4">{{ salvando ? 'Salvo…' : 'Salva' }}</button>
      </form>
    </BottomSheet>
  </div>
</template>

<script setup lang="ts">
import { chiusaIl } from '~/utils/stimaTasse'
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient() as any
const router = useRouter()
const { household, members, loadHousehold } = useHousehold()
const { leggiImpostazioni } = useRisparmio()

const mioId = ref('')
const email = ref('')
const mioNome = computed(() => members.value.find((m: any) => m.user_id === mioId.value)?.display_name || '')

const REGIMI: Record<string, string> = { forfettario: 'Forfettario', ordinario: 'Ordinario', manuale: 'Sì', nessuna: 'No' }
const partitaIva = ref('')

onMounted(async () => {
  await loadHousehold()
  const { data: { session } } = await supabase.auth.getSession()
  mioId.value = session?.user?.id || ''
  email.value = session?.user?.email || ''
  if (!household.value || !mioId.value) return
  const imp = await leggiImpostazioni(household.value.id, mioId.value)
  if (imp.profilo) partitaIva.value = chiusaIl(imp.profilo) ? 'Chiusa' : REGIMI[imp.profilo.regime] || ''
  else if (imp.impostePct > 0) partitaIva.value = 'Sì'
})

// ---------- fogli ----------
const sheet = ref<null | 'nome' | 'password'>(null)
const salvando = ref(false)
const errore = ref('')
const fNome = ref('')
const fPassword = ref('')
const fConferma = ref('')
const passwordOk = ref(false)

function apri(s: 'nome' | 'password') {
  errore.value = ''
  fNome.value = mioNome.value
  fPassword.value = ''
  fConferma.value = ''
  passwordOk.value = false
  sheet.value = s
}
function chiudi() { sheet.value = null }

async function salvaNome() {
  errore.value = ''
  const nome = fNome.value.trim()
  if (!nome) { errore.value = 'Scrivi un nome'; return }
  salvando.value = true
  const { data, error } = await supabase.from('household_members').update({ display_name: nome })
    .eq('household_id', household.value?.id).eq('user_id', mioId.value).select('user_id')
  salvando.value = false
  if (error || !data?.length) { errore.value = error?.message || 'Non sono riuscita a salvare'; return }
  useState<string>('mioNome', () => '').value = nome
  await loadHousehold()
  chiudi()
}

async function salvaPassword() {
  errore.value = ''
  if (fPassword.value.length < 6) { errore.value = 'Minimo 6 caratteri'; return }
  if (fPassword.value !== fConferma.value) { errore.value = 'Le password non coincidono'; return }
  salvando.value = true
  const { error } = await supabase.auth.updateUser({ password: fPassword.value })
  salvando.value = false
  if (error) { errore.value = error.message; return }
  passwordOk.value = true
}

async function logout() {
  await supabase.auth.signOut()
  router.push('/login')
}
</script>
