// app/composables/useRedditi.ts
import type { Database } from '../../types/database.types'

export const useRedditi = () => {
  const supabase = useSupabaseClient<Database>()

  // Reddito attualmente in vigore per un membro (ultima decorrenza <= oggi)
  const getRedditoAttuale = async (householdId: string, userId: string) => {
    const { data, error } = await (supabase as any)
      .from('redditi')
      .select('importo, decorrenza')
      .eq('household_id', householdId)
      .eq('user_id', userId)
      .lte('decorrenza', new Date().toISOString().slice(0, 10))
      .order('decorrenza', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) throw error
    return data?.importo ?? null
  }

  // Redditi attuali di tutti i membri del household, come mappa user_id -> importo
  const getRedditiHousehold = async (householdId: string, memberIds: string[]) => {
    const risultati: Record<string, number | null> = {}
    for (const id of memberIds) {
      risultati[id] = await getRedditoAttuale(householdId, id)
    }
    return risultati
  }

  // Registra un nuovo reddito (storicizzato, con decorrenza da oggi)
  const salvaReddito = async (householdId: string, userId: string, importo: number, decorrenza?: string) => {
    const { data: { session } } = await supabase.auth.getSession()
    const { error } = await (supabase as any)
      .from('redditi')
      .insert({
        household_id: householdId,
        user_id: userId,
        importo,
        decorrenza: decorrenza ?? new Date().toISOString().slice(0, 10),
        created_by: session?.user.id
      })
    if (error) throw error
  }

  return { getRedditoAttuale, getRedditiHousehold, salvaReddito }
}