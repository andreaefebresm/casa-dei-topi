export const useHousehold = () => {
  const supabase = useSupabaseClient()
  const household = useState<any>('household', () => null)
  const members = useState<any[]>('members', () => [])
  const loading = useState<boolean>('household-loading', () => false)

  async function loadHousehold() {
    loading.value = true
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return

    const { data: memberData } = await supabase
      .from('household_members')
      .select('household_id, display_name, role')
      .eq('user_id', session.user.id)
      .limit(1)
      .single() as any

    if (!memberData) return

    const { data: householdData } = await supabase
      .from('households')
      .select('*')
      .eq('id', memberData.household_id)
      .single() as any

    household.value = householdData

    const { data: allMembers } = await (supabase.rpc as any)('get_household_members', {
      p_household_id: memberData.household_id
    })
    members.value = allMembers || []
    loading.value = false
  }

  return { household, members, loading, loadHousehold }
}