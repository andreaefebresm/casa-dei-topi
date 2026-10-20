<template>
  <div class="min-h-screen app-bg text-ink font-sans flex flex-col justify-center px-2 py-10">
    <div class="w-full max-w-[480px] mx-auto flex flex-col gap-[3px]">

      <!-- nuvola decorativa -->
      <div class="relative mx-auto mb-8 h-28 w-44" aria-hidden="true">
        <span class="absolute rounded-full" style="left:6px; top:38px; width:44px; height:44px; background:rgb(var(--cat2))" />
        <span class="absolute rounded-full" style="left:52px; top:6px; width:64px; height:64px; background:rgb(var(--cat3))" />
        <span class="absolute rounded-full" style="left:108px; top:46px; width:56px; height:56px; background:rgb(var(--cat4))" />
        <span class="absolute rounded-full" style="left:70px; top:68px; width:30px; height:30px; background:rgb(var(--cat1))" />
        <span class="absolute rounded-full" style="left:132px; top:8px; width:22px; height:22px; background:rgb(var(--cat5))" />
        <span class="absolute rounded-full" style="left:30px; top:4px; width:16px; height:16px; background:rgb(var(--partner))" />
      </div>

      <h1 class="font-display text-[40px] leading-none text-center">Casa dei Topi</h1>
      <p class="font-label text-[13px] uppercase tracking-[0.04em] text-mute text-center mt-3 mb-8">Configura il tuo spazio</p>

      <!-- scelta -->
      <template v-if="!mode">
        <button type="button" class="h-14 rounded-full bg-ink text-paper text-[14px] uppercase tracking-[0.08em]" @click="mode = 'create'">
          Crea un household
        </button>
        <button type="button" class="h-14 rounded-full bg-card text-ink text-[14px] uppercase tracking-[0.08em]" @click="mode = 'join'">
          Entra con un codice
        </button>
      </template>

      <!-- crea -->
      <form v-else-if="mode === 'create'" class="flex flex-col gap-[3px]" @submit.prevent="createHousehold">
        <button type="button" class="self-start flex items-center gap-2 px-3 py-2 mb-2 font-label text-[13px] uppercase tracking-[0.04em] text-mute" @click="mode = null">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
          Indietro
        </button>

        <section class="bg-card rounded-[28px] p-5">
          <label for="ob-casa" class="font-label text-[13px] uppercase tracking-[0.04em] block mb-3">Nome del tuo household</label>
          <input id="ob-casa" v-model="householdName" type="text" placeholder="es. Casa dei Topi" required
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
        </section>

        <section class="bg-card rounded-[28px] p-5">
          <label for="ob-nome" class="font-label text-[13px] uppercase tracking-[0.04em] block mb-3">Il tuo nome nell'app</label>
          <input id="ob-nome" v-model="displayName" type="text" placeholder="es. Bini" required
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
        </section>

        <p v-if="error" class="text-[14px] flex items-center gap-2 px-3 py-3">
          <span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ error }}
        </p>

        <button type="submit" :disabled="loading"
          class="mt-3 h-14 rounded-full bg-ink text-paper text-[14px] uppercase tracking-[0.08em] disabled:opacity-40">
          {{ loading ? 'Creazione…' : 'Crea household' }}
        </button>
      </form>

      <!-- entra -->
      <form v-else-if="mode === 'join'" class="flex flex-col gap-[3px]" @submit.prevent="joinHousehold">
        <button type="button" class="self-start flex items-center gap-2 px-3 py-2 mb-2 font-label text-[13px] uppercase tracking-[0.04em] text-mute" @click="mode = null">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
          Indietro
        </button>

        <section class="bg-card rounded-[28px] p-5">
          <label for="ob-codice" class="font-label text-[13px] uppercase tracking-[0.04em] block mb-3">Codice invito</label>
          <input id="ob-codice" v-model="inviteCode" type="text" placeholder="ABC123" required autocapitalize="characters"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink uppercase tracking-[0.2em]" />
        </section>

        <section class="bg-card rounded-[28px] p-5">
          <label for="ob-nome2" class="font-label text-[13px] uppercase tracking-[0.04em] block mb-3">Il tuo nome nell'app</label>
          <input id="ob-nome2" v-model="displayName" type="text" placeholder="es. Baxi" required
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
        </section>

        <p v-if="error" class="text-[14px] flex items-center gap-2 px-3 py-3">
          <span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ error }}
        </p>

        <button type="submit" :disabled="loading"
          class="mt-3 h-14 rounded-full bg-ink text-paper text-[14px] uppercase tracking-[0.08em] disabled:opacity-40">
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
