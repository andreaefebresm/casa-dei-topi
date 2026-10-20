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

      <h1 class="font-display text-[40px] leading-none text-center mb-8">Casa dei Topi</h1>

      <!-- messaggio post-registrazione -->
      <section v-if="registrato" class="bg-card rounded-[28px] px-6 py-8 text-center flex flex-col items-center gap-4">
        <div class="h-16 w-16 rounded-full bg-giallo text-black flex items-center justify-center" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>
        </div>
        <p class="font-display text-[28px] leading-tight">Controlla la tua email</p>
        <p class="text-mute text-[14px]">Ti abbiamo mandato un link di conferma. Clicca il link per attivare il tuo account.</p>
        <button type="button" class="font-label text-[13px] uppercase tracking-[0.04em] text-mute underline underline-offset-4 mt-2"
          @click="registrato = false; mode = 'login'">
          Torna al login
        </button>
      </section>

      <!-- form -->
      <form v-else class="flex flex-col gap-[3px]" @submit.prevent="submit">
        <section class="bg-card rounded-[28px] p-5">
          <label for="lg-email" class="font-label text-[13px] uppercase tracking-[0.04em] block mb-3">Email</label>
          <input id="lg-email" v-model="email" type="email" placeholder="tu@email.com" required autocomplete="email"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
        </section>

        <section class="bg-card rounded-[28px] p-5">
          <label for="lg-pw" class="font-label text-[13px] uppercase tracking-[0.04em] block mb-3">Password</label>
          <input id="lg-pw" v-model="password" type="password" placeholder="••••••••" required
            :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
        </section>

        <section v-if="mode === 'register'" class="bg-card rounded-[28px] p-5">
          <label for="lg-pw2" class="font-label text-[13px] uppercase tracking-[0.04em] block mb-3">Conferma password</label>
          <input id="lg-pw2" v-model="passwordConfirm" type="password" placeholder="••••••••" required autocomplete="new-password"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
        </section>

        <p v-if="error" class="text-[14px] flex items-center gap-2 px-3 py-3">
          <span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ error }}
        </p>

        <button type="submit" :disabled="loading"
          class="mt-3 h-14 rounded-full bg-ink text-paper text-[14px] uppercase tracking-[0.08em] disabled:opacity-40">
          {{ loading ? 'Un attimo…' : mode === 'login' ? 'Accedi' : 'Registrati' }}
        </button>
      </form>

      <button v-if="!registrato" type="button"
        class="w-full text-mute text-[14px] mt-6 text-center underline underline-offset-4"
        @click="mode = mode === 'login' ? 'register' : 'login'">
        {{ mode === 'login' ? 'Non hai un account? Registrati' : 'Hai già un account? Accedi' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const supabase = useSupabaseClient()
const router = useRouter()

const email = ref('')
const password = ref('')
const passwordConfirm = ref('')
const mode = ref<'login' | 'register'>('login')
const loading = ref(false)
const error = ref('')
const registrato = ref(false)

async function submit() {
  loading.value = true
  error.value = ''

  if (mode.value === 'register') {
    if (password.value !== passwordConfirm.value) {
      error.value = 'Le password non coincidono'
      loading.value = false
      return
    }

    const { error: err } = await supabase.auth.signUp({
      email: email.value,
      password: password.value
    })

    if (err) {
      error.value = err.message
    } else {
      registrato.value = true
    }

    loading.value = false
    return
  }

  const { error: err } = await supabase.auth.signInWithPassword({
    email: email.value,
    password: password.value
  })

  if (err) {
    error.value = err.message
  } else {
    router.push('/')
  }

  loading.value = false
}
</script>
