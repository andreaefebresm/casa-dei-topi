<template>
  <div class="min-h-screen app-bg text-fg font-sans flex flex-col justify-center px-3 py-10">
    <div class="w-full max-w-[480px] mx-auto flex flex-col">

      <!-- identità: titolo grande e tre card pastello con le forme delle categorie -->
      <div class="px-1">
        <div class="text-[17px] text-fg-muted">Le spese di casa, in due</div>
        <h1 class="titolo text-[96px] mt-1">Grana</h1>
      </div>
      <div class="grid grid-cols-3 gap-1.5 mt-5 mb-6" aria-hidden="true">
        <div class="blocco-lime aspect-[3/4] flex items-end justify-center !p-4">
          <svg viewBox="0 0 60 60" class="w-full"><circle cx="30" cy="30" r="28" fill="rgb(var(--on-acc))" /></svg>
        </div>
        <div class="blocco-sage aspect-[3/4] flex items-end justify-center !p-4 mt-6">
          <svg viewBox="0 0 60 60" class="w-full"><path d="M30 3 58 57H2z" fill="rgb(var(--on-acc))" /></svg>
        </div>
        <div class="blocco-lilac aspect-[3/4] flex items-end justify-center !p-4">
          <svg viewBox="0 0 60 60" class="w-full"><path d="M2 44a28 28 0 0 1 56 0z" fill="rgb(var(--on-acc))" /></svg>
        </div>
      </div>

      <!-- messaggio post-registrazione -->
      <section v-if="registrato" class="card px-6 py-8 text-center flex flex-col items-center gap-4">
        <div class="h-16 w-16 rounded-full bg-primary text-primary-fg flex items-center justify-center" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>
        </div>
        <p class="font-display text-[28px] leading-tight">Controlla la tua email</p>
        <p class="text-fg-muted text-[14px]">Ti abbiamo mandato un link di conferma. Clicca il link per attivare il tuo account.</p>
        <button type="button" class="font-label text-[13px] uppercase tracking-[0.04em] text-mute underline underline-offset-4 mt-2"
          @click="registrato = false; mode = 'login'">
          Torna al login
        </button>
      </section>

      <!-- form -->
      <form v-else class="card p-5 flex flex-col gap-4" @submit.prevent="submit">
        <div>
          <label for="lg-email" class="text-[14px] text-fg-muted block mb-2">Email</label>
          <input id="lg-email" v-model="email" type="email" placeholder="tu@email.com" required autocomplete="email"
            class="field" />
        </div>

        <div>
          <label for="lg-pw" class="text-[14px] text-fg-muted block mb-2">Password</label>
          <input id="lg-pw" v-model="password" type="password" placeholder="••••••••" required
            :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
            class="field" />
        </div>

        <div v-if="mode === 'register'">
          <label for="lg-pw2" class="text-[14px] text-fg-muted block mb-2">Conferma password</label>
          <input id="lg-pw2" v-model="passwordConfirm" type="password" placeholder="••••••••" required autocomplete="new-password"
            class="field" />
        </div>

        <p v-if="error" class="text-[14px] flex items-center gap-2">
          <span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ error }}
        </p>

        <button type="submit" :disabled="loading"
          class="btn-primary h-14 text-[16px] mt-1">
          {{ loading ? 'Un attimo…' : mode === 'login' ? 'Accedi' : 'Registrati' }}
        </button>
      </form>

      <button v-if="!registrato" type="button"
        class="w-full text-fg-muted text-[15px] mt-6 text-center underline underline-offset-4"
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
