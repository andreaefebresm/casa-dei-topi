export default defineNuxtRouteMiddleware(async (to) => {
  const supabase = useSupabaseClient()

  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    return navigateTo('/login')
  }

  if (to.path !== '/onboarding') {
    const { data } = await supabase
      .from('household_members')
      .select('household_id')
      .eq('user_id', session.user.id)
      .limit(1)

    if (!data || data.length === 0) {
      return navigateTo('/onboarding')
    }
  }
})