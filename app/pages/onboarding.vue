<template>
  <div class="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
    <div class="w-full max-w-sm">
      <h1 class="text-white text-3xl font-bold mb-2 text-center">Casa dei Topi 🏠</h1>
      <p class="text-zinc-500 text-sm text-center mb-8">Configura il tuo spazio</p>

      <div v-if="!mode" class="flex flex-col gap-3">
        <button class="bg-white text-zinc-950 font-bold py-3 rounded-lg" @click="mode = 'create'">
          Crea un household
        </button>
        <button class="bg-zinc-900 border border-zinc-700 text-white font-bold py-3 rounded-lg" @click="mode = 'join'">
          Entra con un codice
        </button>
      </div>

      <form v-else-if="mode === 'create'" class="flex flex-col gap-4" @submit.prevent="createHousehold">
        <button class="text-zinc-500 text-sm text-left mb-2" @click="mode = null">← Indietro</button>
        <label class="flex flex-col gap-1">
          <span class="text-zinc-400 text-sm font-medium">Nome del tuo household</span>
          <input v-model="householdName" type="text" placeholder="es. Casa dei Topi" required
            class="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white" />
        </label>
        <label class="flex flex-col gap-1">
          <span class="text-zinc-400 text-sm font-medium">Il tuo nome nell'app</span>
          <input v-model="displayName" type="text" placeholder="es. Bini" required
            class="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white" />
        </label>
        <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
        <button type="submit" :disabled="loading" class="bg-white text-zinc-950 font-bold py-3 rounded-lg mt-2 disabled:opacity-40">
          {{ loading ? 'Creazione…' : 'Crea household' }}
        </button>
      </form>

      <form v-else-if="mode === 'join'" class="flex flex-col gap-4" @submit.prevent="joinHousehold">
        <button class="text-zinc-500 text-sm text-left mb-2" @click="mode = null">← Indietro</button>
        <label class="flex flex-col gap-1">
          <span class="text-zinc-400 text-sm font-medium">Codice invito</span>
          <input v-model="inviteCode" type="text" placeholder="es. ABC123" required
            class="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white uppercase" />
        </label>
        <label class="flex flex-col gap-1">
          <span class="text-zinc-400 text-sm font-medium">Il tuo nome nell'app</span>
          <input v-model="displayName" type="text" placeholder="es. Baxi" required
            class="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white" />
        </label>
        <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
        <button type="submit" :disabled="loading" class="bg-white text-zinc-950 font-bold py-3 rounded-lg mt-2 disabled:opacity-40">
          {{ loading ? 'Accesso…' : 'Entra' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

import type { Database } from '../../types/database.types'

const supabase = useSupabaseClient<Database>()
const user = useSupabaseUser()
const router = useRouter()

const mode = ref<'create' | 'join' | null>(null)
const householdName = ref('')
const displayName = ref('')
const inviteCode = ref('')
const loading = ref(false)
const error = ref('')

async function createHousehold() {
  loading.value = true
  error.value = ''

  const { data: { session } } = await supabase.auth.getSession()
  console.log('session:', session)

  try {
    const { data: householdRaw, error: hErr } = await supabase
      .from('households')
      .insert({ name: householdName.value } as any)
      .select()
      .single()
    if (hErr) throw hErr
    const household = householdRaw as any

    const { error: mErr } = await supabase
      .from('household_members')
      .insert({
        household_id: household.id,
        user_id: user.value!.id,
        role: 'owner',
        display_name: displayName.value
      } as any)
    if (mErr) throw mErr

    router.push('/')
  } catch (e: any) {
    error.value = e.message
  }
  loading.value = false
}

async function joinHousehold() {
  loading.value = true
  error.value = ''
  try {
    const { data: inviteRaw, error: iErr } = await supabase
      .from('invites')
      .select()
      .eq('code', inviteCode.value.toUpperCase())
      .eq('used', false)
      .gt('expires_at', new Date().toISOString())
      .single()
    if (iErr || !inviteRaw) throw new Error('Codice non valido o scaduto')
    const invite = inviteRaw as any

    const { error: mErr } = await supabase
      .from('household_members')
      .insert({
        household_id: invite.household_id,
        user_id: user.value!.id,
        role: 'member',
        display_name: displayName.value
      } as any)
    if (mErr) throw mErr

    await supabase.from('invites').update({ used: true } as any).eq('id', (invite as any).id)

    router.push('/')
  } catch (e: any) {
    error.value = e.message
  }
  loading.value = false
}
</script>
