// app/composables/useDivisione.ts
import type { Database } from '../../types/database.types'

export const useDivisione = () => {
  const supabase = useSupabaseClient<Database>()
  const { getRedditiHousehold } = useRedditi()

  // Percentuale suggerita in base al rapporto tra i redditi (non impone nulla, solo suggerimento)
  const suggerisciPercentuale = (redditi: Record<string, number | null>, userId: string): number | null => {
    const entries = Object.entries(redditi).filter(([, v]) => v !== null && v! > 0) as [string, number][]
    if (entries.length < 2) return null // servono almeno 2 redditi noti per suggerire qualcosa
    const totale = entries.reduce((sum, [, v]) => sum + v, 0)
    const mio = entries.find(([id]) => id === userId)?.[1]
    if (mio === undefined) return null
    return Math.round((mio / totale) * 1000) / 10 // una cifra decimale
  }

  // Percentuale attualmente in vigore per un membro, con override per categoria se presente
  // (ultima decorrenza <= oggi; prima cerca override per categoria, poi il default household-wide)
  const getPercentualeEffettiva = async (
    householdId: string,
    userId: string,
    categoriaId?: string | null
  ): Promise<number | null> => {
    if (categoriaId) {
      const { data: override } = await (supabase as any)
        .from('divisione_percentuali')
        .select('percentuale')
        .eq('household_id', householdId)
        .eq('user_id', userId)
        .eq('categoria_id', categoriaId)
        .lte('decorrenza', new Date().toISOString().slice(0, 10))
        .order('decorrenza', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (override?.percentuale !== undefined) return override.percentuale
    }

    const { data } = await (supabase as any)
      .from('divisione_percentuali')
      .select('percentuale')
      .eq('household_id', householdId)
      .eq('user_id', userId)
      .is('categoria_id', null)
      .lte('decorrenza', new Date().toISOString().slice(0, 10))
      .order('decorrenza', { ascending: false })
      .limit(1)
      .maybeSingle()

    return data?.percentuale ?? null
  }

  // Salva una nuova percentuale (default household-wide, o override se si passa categoriaId)
  const salvaPercentuale = async (
    householdId: string,
    userId: string,
    percentuale: number,
    categoriaId?: string | null,
    decorrenza?: string
  ) => {
    const { data: { session } } = await supabase.auth.getSession()
    const { error } = await (supabase as any)
      .from('divisione_percentuali')
      .insert({
        household_id: householdId,
        user_id: userId,
        categoria_id: categoriaId ?? null,
        percentuale,
        decorrenza: decorrenza ?? new Date().toISOString().slice(0, 10),
        created_by: session?.user.id
      })
    if (error) throw error
  }

  return { suggerisciPercentuale, getPercentualeEffettiva, salvaPercentuale, getRedditiHousehold }
}