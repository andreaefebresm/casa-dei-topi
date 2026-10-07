<template>
  <div class="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
    <div class="w-full max-w-sm">
      <h1 class="text-white text-3xl font-bold mb-8 text-center">Casa dei Topi 🏠</h1>

      <!-- Messaggio post-registrazione -->
      <div v-if="registrato" class="text-center flex flex-col gap-4">
        <div class="text-4xl">📬</div>
        <p class="text-white font-semibold">Controlla la tua email</p>
        <p class="text-zinc-400 text-sm">Ti abbiamo mandato un link di conferma. Clicca il link per attivare il tuo account.</p>
        <button class="text-zinc-500 text-sm mt-4" @click="registrato = false; mode = 'login'">
          Torna al login
        </button>
      </div>

      <!-- Form -->
      <form v-else class="flex flex-col gap-4" @submit.prevent="submit">
        <label class="flex flex-col gap-1">
          <span class="text-zinc-400 text-sm font-medium">Email</span>
          <input
            v-model="email"
            type="email"
            placeholder="tu@email.com"
            required
            class="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white"
          />
        </label>

        <label class="flex flex-col gap-1">
          <span class="text-zinc-400 text-sm font-medium">Password</span>
          <input
            v-model="password"
            type="password"
            placeholder="••••••••"
            required
            class="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white"
          />
        </label>

        <label v-if="mode === 'register'" class="flex flex-col gap-1">
          <span class="text-zinc-400 text-sm font-medium">Conferma password</span>
          <input
            v-model="passwordConfirm"
            type="password"
            placeholder="••••••••"
            required
            class="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white"
          />
        </label>

        <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>

        <button
          type="submit"
          :disabled="loading"
          class="bg-white text-zinc-950 font-bold py-3 rounded-lg mt-2 disabled:opacity-40"
        >
          {{ mode === 'login' ? 'Accedi' : 'Registrati' }}
        </button>
      </form>

      <button
        v-if="!registrato"
        class="w-full text-zinc-500 text-sm mt-6 text-center"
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