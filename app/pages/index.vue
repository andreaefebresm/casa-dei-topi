<template>
  <div>
    <p>Benvenuta, {{ user?.email }}</p>
    <button @click="logout">Esci</button>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()
const router = useRouter()

async function logout() {
  await supabase.auth.signOut()
  router.push('/login')
}
</script>
