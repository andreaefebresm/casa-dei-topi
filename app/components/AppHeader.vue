<template>
  <header class="flex items-start gap-3 pb-4 pt-1">
    <NuxtLink v-if="indietro" :to="indietro" aria-label="Indietro" @click.capture="torna"
      class="h-11 w-11 rounded-full bg-surface flex items-center justify-center shrink-0">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
    </NuxtLink>

    <h1 class="titolo text-[52px] flex-1 min-w-0 pt-0.5">
      {{ title }}<sup v-if="count !== null" class="text-fg-muted text-[0.4em] tracking-normal align-top ml-1 relative top-[0.35em]">({{ count }})</sup>
    </h1>

    <NuxtLink v-if="avatar" to="/impostazioni" aria-label="Impostazioni"
      class="h-11 w-11 rounded-full bg-acc-lime text-on-acc flex items-center justify-center font-display font-medium text-[17px] shrink-0">
      {{ iniziale }}
    </NuxtLink>
  </header>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ title: string; indietro?: string; avatar?: boolean; count?: number | null }>(), {
  count: null,
  indietro: '',
  avatar: true
})

// torna alla pagina da cui sei arrivata; "indietro" serve se l'app si è aperta qui
const router = useRouter()
function torna(e: MouseEvent) {
  if (!window.history.state?.back) return
  e.preventDefault()
  e.stopPropagation()
  router.back()
}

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
