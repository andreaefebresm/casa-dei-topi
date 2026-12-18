<template>
  <div class="min-h-screen app-bg text-fg font-sans flex flex-col justify-center px-3 py-10">
    <div class="w-full max-w-[480px] mx-auto flex flex-col gap-1.5">

      <div class="px-1 mb-8">
        <div class="text-[17px] text-fg-muted">Configura il tuo spazio</div>
        <h1 class="titolo text-[72px] mt-1">Grana</h1>
      </div>

      <!-- scelta -->
      <template v-if="!mode">
        <button type="button" class="h-14 rounded-full bg-primary text-primary-fg text-[16px]" @click="mode = 'create'">
          Crea un household
        </button>
        <button type="button" class="h-14 rounded-full card text-ink text-[16px]" @click="mode = 'join'">
          Entra con un codice
        </button>
      </template>

      <!-- crea -->
      <form v-else-if="mode === 'create'" class="flex flex-col gap-1.5" @submit.prevent="createHousehold">
        <button type="button" class="self-start flex items-center gap-2 px-3 py-2 mb-2 font-label text-[13px] uppercase tracking-[0.04em] text-mute" @click="mode = null">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
          Indietro
        </button>

        <section class="card p-5">
          <label for="ob-casa" class="text-[14px] text-fg-muted block mb-2">Nome del tuo household</label>
          <input id="ob-casa" v-model="householdName" type="text" placeholder="es. Grana" required
            class="field" />
        </section>

        <section class="card p-5">
          <label for="ob-nome" class="text-[14px] text-fg-muted block mb-2">Il tuo nome nell'app</label>
          <input id="ob-nome" v-model="displayName" type="text" placeholder="es. Bini" required
            class="field" />
        </section>

        <p v-if="error" class="text-[14px] flex items-center gap-2 px-3 py-3">
          <span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ error }}
        </p>

        <button type="submit" :disabled="loading"
          class="mt-3 h-14 rounded-full bg-primary text-primary-fg text-[16px] disabled:opacity-40">
          {{ loading ? 'Creazione…' : 'Crea household' }}
        </button>
      </form>

      <!-- entra -->
      <form v-else-if="mode === 'join'" class="flex flex-col gap-1.5" @submit.prevent="joinHousehold">
        <button type="button" class="self-start flex items-center gap-2 px-3 py-2 mb-2 font-label text-[13px] uppercase tracking-[0.04em] text-mute" @click="mode = null">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
          Indietro
        </button>

        <section class="card p-5">
          <label for="ob-codice" class="text-[14px] text-fg-muted block mb-2">Codice invito</label>
          <input id="ob-codice" v-model="inviteCode" type="text" placeholder="ABC123" required autocapitalize="characters"
            class="field uppercase tracking-[0.2em]" />
        </section>

        <section class="card p-5">
          <label for="ob-nome2" class="text-[14px] text-fg-muted block mb-2">Il tuo nome nell'app</label>
          <input id="ob-nome2" v-model="displayName" type="text" placeholder="es. Baxi" required
            class="field" />
        </section>

        <p v-if="error" class="text-[14px] flex items-center gap-2 px-3 py-3">
          <span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ error }}
        </p>

        <button type="submit" :disabled="loading"
          class="mt-3 h-14 rounded-full bg-primary text-primary-fg text-[16px] disabled:opacity-40">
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
  try {
    const { error: err } = await supabase
      .rpc('create_household', {
        household_name: householdName.value,
        user_display_name: displayName.value
      })
    if (err) throw err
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
    const { error: err } = await (supabase.rpc as any)('join_household', {
      p_code: inviteCode.value.toUpperCase(),
      p_display_name: displayName.value
    })
    if (err) throw err
    router.push('/')
  } catch (e: any) {
    error.value = e.message
  }
  loading.value = false
}
</script>
