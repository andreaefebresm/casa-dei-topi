export default defineNuxtRouteMiddleware(async (to) => {
  const user = useSupabaseUser()
  const supabase = useSupabaseClient()

  if (!user.value) {
    return navigateTo('/login')
  }

  // Se non è già sull'onboarding, controlla se ha un household
  if (to.path !== '/onboarding') {
    const { data } = await supabase
      .from('household_members')
      .select('household_id')
      .eq('user_id', user.value.id)
      .limit(1)

    if (!data || data.length === 0) {
      return navigateTo('/onboarding')
    }
  }
})
