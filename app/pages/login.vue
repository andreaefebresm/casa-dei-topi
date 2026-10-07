<template>
  <div class="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
    <div class="w-full max-w-sm">
      <h1 class="text-white text-3xl font-bold mb-8 text-center">Casa dei Topi 🏠</h1>

      <form class="flex flex-col gap-4" @submit.prevent="submit">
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
const mode = ref<'login' | 'register'>('login')
const loading = ref(false)
const error = ref('')

async function submit() {
  loading.value = true
  error.value = ''

  const { error: err } = mode.value === 'login'
    ? await supabase.auth.signInWithPassword({ email: email.value, password: password.value })
    : await supabase.auth.signUp({ email: email.value, password: password.value })

  if (err) {
    error.value = err.message
  } else {
    router.push('/')
  }

  loading.value = false
}
</script>
