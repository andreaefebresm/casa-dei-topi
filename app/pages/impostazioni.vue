<template>
    <div class="min-h-screen bg-zinc-950 text-white pb-24">
        <header class="px-4 py-4 flex justify-between items-center border-b border-zinc-800">
            <button class="text-zinc-500" @click="router.push('/')">← Indietro</button>
            <h1 class="text-lg font-bold">Impostazioni</h1>
            <div class="w-12" />
        </header>

        <div class="px-4 py-6 flex flex-col gap-6">

            <!-- Profilo utente -->
            <div>
                <h2 class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3">Il tuo profilo</h2>
                <div class="bg-zinc-900 rounded-2xl px-4 py-4 flex items-center gap-4">
                    <div
                        class="w-12 h-12 rounded-full bg-zinc-700 flex items-center justify-center text-lg font-bold shrink-0">
                        {{ mioDisplayName?.charAt(0)?.toUpperCase() || '?' }}
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="font-semibold">{{ mioDisplayName }}</div>
                        <div class="text-zinc-500 text-sm truncate">{{ session?.user?.email }}</div>
                    </div>
                </div>
                <div class="bg-zinc-900 rounded-2xl px-4 py-4 flex flex-col gap-3 mt-2">
                    <label class="flex flex-col gap-1">
                        <span class="text-zinc-400 text-sm">Il tuo nome nell'app</span>
                        <input v-model="nuovoDisplayName" type="text" :placeholder="mioDisplayName || 'es. Bini'"
                            class="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white" />
                    </label>
                    <p v-if="displayNameOk" class="text-green-400 text-sm">✓ Nome aggiornato</p>
                    <p v-if="displayNameError" class="text-red-400 text-sm">{{ displayNameError }}</p>
                    <button :disabled="loadingDisplayName"
                        class="bg-white text-zinc-950 font-bold py-3 rounded-xl disabled:opacity-40"
                        @click="aggiornaDisplayName">
                        {{ loadingDisplayName ? 'Salvataggio…' : 'Aggiorna nome' }}
                    </button>
                </div>
            </div>

            <!-- Household -->
            <div>
                <h2 class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3">Household</h2>
                <div class="bg-zinc-900 rounded-2xl px-4 py-4 flex flex-col gap-3">
                    <label class="flex flex-col gap-1">
                        <span class="text-zinc-400 text-sm">Nome</span>
                        <input v-model="nomeHousehold" type="text" :placeholder="household?.name"
                            class="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white" />
                    </label>
                    <p v-if="householdOk" class="text-green-400 text-sm">✓ Nome aggiornato</p>
                    <p v-if="householdError" class="text-red-400 text-sm">{{ householdError }}</p>
                    <button :disabled="loadingHousehold"
                        class="bg-white text-zinc-950 font-bold py-3 rounded-xl disabled:opacity-40"
                        @click="aggiornaHousehold">
                        {{ loadingHousehold ? 'Salvataggio…' : 'Aggiorna nome household' }}
                    </button>
                </div>
            </div>

            <!-- Conto comune e visibilità (solo con più di un membro) -->
            <div v-if="members.length > 1">
                <h2 class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3">Come gestite le spese</h2>
                <div class="bg-zinc-900 rounded-2xl px-4 py-4 flex flex-col gap-5">
                    <div class="flex flex-col gap-2">
                        <span class="text-zinc-400 text-sm">Avete un conto in comune?</span>
                        <div class="grid grid-cols-2 gap-2">
                            <button
                                :class="household?.has_conto_comune ? 'bg-white text-zinc-950' : 'bg-zinc-800 border border-zinc-700 text-zinc-400'"
                                class="rounded-xl py-3 font-semibold" @click="salvaImpostazioneHousehold({ has_conto_comune: true })">Sì</button>
                            <button
                                :class="!household?.has_conto_comune ? 'bg-white text-zinc-950' : 'bg-zinc-800 border border-zinc-700 text-zinc-400'"
                                class="rounded-xl py-3 font-semibold" @click="salvaImpostazioneHousehold({ has_conto_comune: false })">No</button>
                        </div>
                    </div>

                    <div class="flex flex-col gap-2">
                        <span class="text-zinc-400 text-sm">Spese private: il partner le vede?</span>
                        <div class="grid grid-cols-2 gap-2">
                            <button
                                :class="household?.visibilita_spese_private === 'visibile' ? 'bg-white text-zinc-950' : 'bg-zinc-800 border border-zinc-700 text-zinc-400'"
                                class="rounded-xl py-3 font-semibold" @click="salvaImpostazioneHousehold({ visibilita_spese_private: 'visibile' })">Visibili</button>
                            <button
                                :class="household?.visibilita_spese_private === 'nascosta' ? 'bg-white text-zinc-950' : 'bg-zinc-800 border border-zinc-700 text-zinc-400'"
                                class="rounded-xl py-3 font-semibold" @click="salvaImpostazioneHousehold({ visibilita_spese_private: 'nascosta' })">Nascoste</button>
                        </div>
                        <p class="text-zinc-600 text-xs">Vale per entrambi. Per ora salva solo l'impostazione: il nascondimento vero nelle liste arriva con la pagina Transazioni.</p>
                    </div>
                    <p v-if="impostazioneError" class="text-red-400 text-sm">{{ impostazioneError }}</p>
                </div>
            </div>

            <!-- Reddito -->
            <div v-if="members.length > 1">
                <h2 class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3">Reddito</h2>
                <div class="bg-zinc-900 rounded-2xl px-4 py-4 flex flex-col gap-3">
                    <p class="text-zinc-400 text-sm">Visibile a entrambi. Serve solo a suggerire la percentuale di divisione.</p>
                    <div v-if="partner" class="flex justify-between text-sm">
                        <span class="text-zinc-400">{{ partner.display_name }}</span>
                        <span class="font-semibold">{{ redditiMap[partner.user_id] != null ? '€' + redditiMap[partner.user_id] : 'non inserito' }}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-zinc-400">{{ mioDisplayName }} (tu)</span>
                        <span class="font-semibold">{{ miaId && redditiMap[miaId] != null ? '€' + redditiMap[miaId] : 'non inserito' }}</span>
                    </div>
                    <label class="flex flex-col gap-1">
                        <span class="text-zinc-400 text-sm">Nuovo reddito mensile</span>
                        <input v-model="nuovoReddito" type="text" inputmode="decimal" placeholder="es. 1800"
                            class="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white" />
                    </label>
                    <label class="flex flex-col gap-1">
                        <span class="text-zinc-400 text-sm">In vigore dal</span>
                        <input v-model="decorrenzaReddito" type="date"
                            class="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white" />
                    </label>
                    <p v-if="redditoError" class="text-red-400 text-sm">{{ redditoError }}</p>
                    <p v-if="redditoOk" class="text-green-400 text-sm">✓ Reddito salvato</p>
                    <button :disabled="loadingReddito"
                        class="bg-white text-zinc-950 font-bold py-3 rounded-xl disabled:opacity-40"
                        @click="salvaMioReddito">
                        {{ loadingReddito ? 'Salvataggio…' : 'Salva reddito' }}
                    </button>
                </div>
            </div>

            <!-- Divisione spese condivise -->
            <div v-if="members.length === 2">
                <h2 class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3">Divisione spese condivise</h2>
                <div class="bg-zinc-900 rounded-2xl px-4 py-4 flex flex-col gap-3">
                    <div class="flex justify-between text-sm">
                        <span class="text-zinc-400">In vigore ora</span>
                        <span class="font-semibold">
                            {{ mioDisplayName }} {{ percAttuale }}% · {{ partner?.display_name }} {{ Math.round((100 - percAttuale) * 10) / 10 }}%
                        </span>
                    </div>
                    <div v-if="suggerimento !== null" class="bg-zinc-800 rounded-xl px-4 py-3 text-sm flex justify-between items-center gap-3">
                        <span class="text-zinc-400">In base ai redditi: tu {{ suggerimento }}%</span>
                        <button class="text-white font-semibold shrink-0" @click="miaPerc = String(suggerimento)">Usa</button>
                    </div>
                    <p v-else class="text-zinc-600 text-xs">Il suggerimento appare quando entrambi avete inserito il reddito.</p>

                    <label class="flex flex-col gap-1">
                        <span class="text-zinc-400 text-sm">La tua quota (%)</span>
                        <input v-model="miaPerc" type="text" inputmode="decimal" placeholder="es. 50"
                            class="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white" />
                    </label>
                    <label class="flex flex-col gap-1">
                        <span class="text-zinc-400 text-sm">In vigore dal (non retroattivo)</span>
                        <input v-model="decorrenzaPerc" type="date"
                            class="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white" />
                    </label>
                    <p v-if="percError" class="text-red-400 text-sm">{{ percError }}</p>
                    <p v-if="percOk" class="text-green-400 text-sm">✓ Percentuale salvata</p>
                    <button :disabled="loadingPerc"
                        class="bg-white text-zinc-950 font-bold py-3 rounded-xl disabled:opacity-40"
                        @click="salvaDivisione(null)">
                        {{ loadingPerc ? 'Salvataggio…' : 'Salva divisione di default' }}
                    </button>

                    <!-- Override per categoria -->
                    <div class="border-t border-zinc-800 pt-3 flex flex-col gap-3">
                        <span class="text-zinc-400 text-sm">Divisione diversa per una categoria</span>
                        <select v-model="categoriaOverride" @change="caricaPercCategoria"
                            class="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white">
                            <option value="">Scegli categoria…</option>
                            <option v-for="c in categorieSpesa" :key="c.id" :value="c.id">{{ c.icon }} {{ c.name }}</option>
                        </select>
                        <template v-if="categoriaOverride">
                            <p class="text-zinc-500 text-xs">In vigore per questa categoria: tu {{ percCategoria }}%</p>
                            <input v-model="percOverride" type="text" inputmode="decimal" placeholder="La tua quota (%)"
                                class="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white" />
                            <button :disabled="loadingPerc"
                                class="bg-zinc-800 border border-zinc-700 text-white font-bold py-3 rounded-xl disabled:opacity-40"
                                @click="salvaDivisione(categoriaOverride)">
                                Salva per questa categoria
                            </button>
                        </template>
                    </div>
                </div>
            </div>

            <!-- Membri -->
            <div>
                <h2 class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3">Membri</h2>
                <div class="bg-zinc-900 rounded-2xl overflow-hidden">
                    <div v-for="m in members" :key="m.user_id"
                        class="px-4 py-3 flex justify-between items-center border-b border-zinc-800 last:border-0">
                        <div class="flex items-center gap-3">
                            <div
                                class="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-sm font-bold">
                                {{ m.display_name?.charAt(0)?.toUpperCase() }}
                            </div>
                            <span class="font-medium">{{ m.display_name }}</span>
                        </div>
                        <span class="text-zinc-500 text-sm">{{ m.role }}</span>
                    </div>
                </div>
            </div>

            <!-- Invita -->
            <div>
                <h2 class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3">Invita qualcuno</h2>
                <div class="bg-zinc-900 rounded-2xl px-4 py-4 flex flex-col gap-3">
                    <p class="text-zinc-400 text-sm">Genera un codice da condividere. Valido 7 giorni.</p>
                    <div v-if="codice" class="bg-zinc-800 rounded-xl px-4 py-3 flex justify-between items-center">
                        <span class="font-mono text-2xl font-bold tracking-widest">{{ codice }}</span>
                        <button class="text-zinc-400 text-sm" @click="copia">{{ copiato ? '✓ Copiato' : 'Copia'
                        }}</button>
                    </div>
                    <button :disabled="loadingCodice"
                        class="bg-white text-zinc-950 font-bold py-3 rounded-xl disabled:opacity-40"
                        @click="generaCodice">
                        {{ loadingCodice ? 'Generazione…' : codice ? 'Genera nuovo codice' : 'Genera codice' }}
                    </button>
                </div>
            </div>

            <!-- Cambio password -->
            <div>
                <h2 class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3">Cambia password</h2>
                <div class="bg-zinc-900 rounded-2xl px-4 py-4 flex flex-col gap-3">
                    <label class="flex flex-col gap-1">
                        <span class="text-zinc-400 text-sm">Nuova password</span>
                        <input v-model="nuovaPassword" type="password" placeholder="••••••••"
                            class="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white" />
                    </label>
                    <label class="flex flex-col gap-1">
                        <span class="text-zinc-400 text-sm">Conferma nuova password</span>
                        <input v-model="confermaPassword" type="password" placeholder="••••••••"
                            class="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white" />
                    </label>
                    <p v-if="passwordError" class="text-red-400 text-sm">{{ passwordError }}</p>
                    <p v-if="passwordOk" class="text-green-400 text-sm">✓ Password aggiornata</p>
                    <button :disabled="loadingPassword"
                        class="bg-white text-zinc-950 font-bold py-3 rounded-xl disabled:opacity-40"
                        @click="cambiaPassword">
                        {{ loadingPassword ? 'Aggiornamento…' : 'Aggiorna password' }}
                    </button>
                </div>
            </div>

            <!-- Logout -->
            <button class="text-red-400 text-sm text-center mt-4" @click="logout">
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

const oggi = () => new Date().toISOString().slice(0, 10)
const parseNum = (v: string) => parseFloat(v.replace(',', '.').replace(/[^0-9.]/g, ''))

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
