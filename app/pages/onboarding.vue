<template>
  <div class="min-h-screen app-bg text-ink font-sans flex items-center justify-center px-4 py-10">
    <div class="w-full max-w-sm">

      <!-- nuvola di pallini decorativa -->
      <div class="relative mx-auto mb-6 h-28 w-44" aria-hidden="true">
        <span class="plus-grad absolute rounded-full" style="left:6px; top:38px; width:44px; height:44px" />
        <span class="hero-grad absolute rounded-full shadow-float" style="left:52px; top:6px; width:64px; height:64px" />
        <span class="plus-grad absolute rounded-full" style="left:108px; top:46px; width:56px; height:56px" />
        <span class="hero-grad absolute rounded-full shadow-float" style="left:70px; top:68px; width:30px; height:30px" />
        <span class="plus-grad absolute rounded-full" style="left:132px; top:8px; width:22px; height:22px" />
        <span class="hero-grad absolute rounded-full" style="left:30px; top:4px; width:16px; height:16px" />
      </div>

      <h1 class="font-display text-4xl mb-2 text-center">Casa dei Topi</h1>
      <p class="font-label text-[11px] uppercase tracking-[0.18em] text-mute text-center mb-8">Configura il tuo spazio</p>

      <div v-if="!mode" class="flex flex-col gap-3">
        <button class="plus-grad text-solid shadow-float font-label text-[12px] uppercase tracking-[0.18em] py-4 rounded-full" @click="mode = 'create'">
          Crea un household
        </button>
        <button class="bg-card border border-line text-ink shadow-float font-label text-[12px] uppercase tracking-[0.18em] py-4 rounded-full" @click="mode = 'join'">
          Entra con un codice
        </button>
      </div>

      <form v-else-if="mode === 'create'" class="bg-card rounded-[28px] shadow-float px-4 py-5 flex flex-col gap-4" @submit.prevent="createHousehold">
        <button type="button" class="font-label text-[11px] uppercase tracking-[0.18em] text-mute text-left" @click="mode = null">← Indietro</button>
        <label class="flex flex-col gap-2">
          <span class="font-label text-[11px] uppercase tracking-[0.18em] text-mute px-1">Nome del tuo household</span>
          <input v-model="householdName" type="text" placeholder="es. Casa dei Topi" required
            class="bg-paper border border-line rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute/60 outline-none focus:border-ink" />
        </label>
        <label class="flex flex-col gap-2">
          <span class="font-label text-[11px] uppercase tracking-[0.18em] text-mute px-1">Il tuo nome nell'app</span>
          <input v-model="displayName" type="text" placeholder="es. Bini" required
            class="bg-paper border border-line rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute/60 outline-none focus:border-ink" />
        </label>
        <p v-if="error" class="text-ink text-sm flex items-center gap-2 px-1">
          <span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ error }}
        </p>
        <button type="submit" :disabled="loading"
          class="plus-grad text-solid shadow-float font-label text-[12px] uppercase tracking-[0.18em] py-4 rounded-full mt-1 disabled:opacity-40">
          {{ loading ? 'Creazione…' : 'Crea household' }}
        </button>
      </form>

      <form v-else-if="mode === 'join'" class="bg-card rounded-[28px] shadow-float px-4 py-5 flex flex-col gap-4" @submit.prevent="joinHousehold">
        <button type="button" class="font-label text-[11px] uppercase tracking-[0.18em] text-mute text-left" @click="mode = null">← Indietro</button>
        <label class="flex flex-col gap-2">
          <span class="font-label text-[11px] uppercase tracking-[0.18em] text-mute px-1">Codice invito</span>
          <input v-model="inviteCode" type="text" placeholder="es. ABC123" required
            class="bg-paper border border-line rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute/60 outline-none focus:border-ink uppercase font-label tracking-[0.2em]" />
        </label>
        <label class="flex flex-col gap-2">
          <span class="font-label text-[11px] uppercase tracking-[0.18em] text-mute px-1">Il tuo nome nell'app</span>
          <input v-model="displayName" type="text" placeholder="es. Baxi" required
            class="bg-paper border border-line rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute/60 outline-none focus:border-ink" />
        </label>
        <p v-if="error" class="text-ink text-sm flex items-center gap-2 px-1">
          <span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ error }}
        </p>
        <button type="submit" :disabled="loading"
          class="plus-grad text-solid shadow-float font-label text-[12px] uppercase tracking-[0.18em] py-4 rounded-full mt-1 disabled:opacity-40">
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
