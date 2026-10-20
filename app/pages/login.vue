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

      <h1 class="font-display text-4xl mb-8 text-center">Casa dei Topi</h1>

      <!-- Messaggio post-registrazione -->
      <div v-if="registrato" class="bg-card rounded-[28px] shadow-float px-6 py-8 text-center flex flex-col items-center gap-4">
        <div class="plus-grad h-16 w-16 rounded-full flex items-center justify-center text-3xl">📬</div>
        <p class="font-display text-2xl">Controlla la tua email</p>
        <p class="text-mute text-sm">Ti abbiamo mandato un link di conferma. Clicca il link per attivare il tuo account.</p>
        <button class="font-label text-[11px] uppercase tracking-[0.18em] text-mute underline underline-offset-4 mt-2" @click="registrato = false; mode = 'login'">
          Torna al login
        </button>
      </div>

      <!-- Form -->
      <form v-else class="bg-card rounded-[28px] shadow-float px-4 py-5 flex flex-col gap-4" @submit.prevent="submit">
        <label class="flex flex-col gap-2">
          <span class="font-label text-[11px] uppercase tracking-[0.18em] text-mute px-1">Email</span>
          <input
            v-model="email"
            type="email"
            placeholder="tu@email.com"
            required
            class="bg-paper border border-line rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute/60 outline-none focus:border-ink"
          />
        </label>

        <label class="flex flex-col gap-2">
          <span class="font-label text-[11px] uppercase tracking-[0.18em] text-mute px-1">Password</span>
          <input
            v-model="password"
            type="password"
            placeholder="••••••••"
            required
            class="bg-paper border border-line rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute/60 outline-none focus:border-ink"
          />
        </label>

        <label v-if="mode === 'register'" class="flex flex-col gap-2">
          <span class="font-label text-[11px] uppercase tracking-[0.18em] text-mute px-1">Conferma password</span>
          <input
            v-model="passwordConfirm"
            type="password"
            placeholder="••••••••"
            required
            class="bg-paper border border-line rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute/60 outline-none focus:border-ink"
          />
        </label>

        <p v-if="error" class="text-ink text-sm flex items-center gap-2 px-1">
          <span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ error }}
        </p>

        <button
          type="submit"
          :disabled="loading"
          class="plus-grad text-solid shadow-float font-label text-[12px] uppercase tracking-[0.18em] py-4 rounded-full mt-1 disabled:opacity-40"
        >
          {{ mode === 'login' ? 'Accedi' : 'Registrati' }}
        </button>
      </form>

      <button
        v-if="!registrato"
        class="w-full text-mute text-sm mt-6 text-center underline underline-offset-4"
        @click="mode = mode === 'login' ? 'register' : 'login'"
      >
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
