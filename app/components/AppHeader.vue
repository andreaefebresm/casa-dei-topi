<template>
  <header class="flex items-center gap-3 pb-6">
    <NuxtLink v-if="indietro" :to="indietro" aria-label="Indietro"
      class="h-11 w-11 rounded-full bg-card flex items-center justify-center shrink-0">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
    </NuxtLink>

    <h1 class="font-display text-[32px] leading-none flex-1 min-w-0 truncate">{{ title }}</h1>

    <NuxtLink v-if="avatar" to="/impostazioni" aria-label="Impostazioni"
      class="h-11 w-11 rounded-full bg-avatar text-paper flex items-center justify-center font-display text-[18px] shrink-0">
      {{ iniziale }}
    </NuxtLink>
  </header>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ title: string; indietro?: string; avatar?: boolean }>(), {
  indietro: '',
  avatar: true
})

const supabase = useSupabaseClient() as any

// il nome si legge una volta sola e resta condiviso tra le pagine
const nome = useState<string>('mioNome', () => '')
const iniziale = computed(() => nome.value.charAt(0).toUpperCase() || '·')

onMounted(async () => {
  if (!props.avatar || nome.value) return
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return
  const { data } = await supabase.from('household_members')
    .select('display_name').eq('user_id', session.user.id).limit(1).maybeSingle()
  nome.value = data?.display_name || session.user.email || ''
})
</script>
