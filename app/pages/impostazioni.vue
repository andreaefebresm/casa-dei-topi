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

const codice = ref('')
const copiato = ref(false)
const loadingCodice = ref(false)

const nuovaPassword = ref('')
const confermaPassword = ref('')
const passwordError = ref('')
const passwordOk = ref(false)
const loadingPassword = ref(false)

onMounted(async () => {
    await loadHousehold()
    const { data: { session: s } } = await supabase.auth.getSession()
    session.value = s
    // Trova il display name dell'utente loggato
    const me = members.value.find(m => m.user_id === s?.user?.id)
    mioDisplayName.value = me?.display_name || ''
    nomeHousehold.value = household.value?.name || ''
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