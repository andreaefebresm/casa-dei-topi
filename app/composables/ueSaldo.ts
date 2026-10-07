// app/composables/useSaldo.ts
import type { Database } from '../../types/database.types'

interface Percentuale {
  user_id: string
  categoria_id: string | null
  percentuale: number
  decorrenza: string
}

export const useSaldo = () => {
  const supabase = useSupabaseClient<Database>()

  // Percentuale in vigore per un utente alla DATA DELLA SPESA (non oggi), con override per categoria
  const percentualeAllaData = (
    percentuali: Percentuale[],
    userId: string,
    categoriaId: string | null,
    data: string
  ): number => {
    const candidata = (catId: string | null) =>
      percentuali
        .filter(p => p.user_id === userId && p.categoria_id === catId && p.decorrenza <= data)
        .sort((a, b) => b.decorrenza.localeCompare(a.decorrenza))[0]

    const override = categoriaId ? candidata(categoriaId) : undefined
    if (override) return override.percentuale

    const standard = candidata(null)
    if (standard) return standard.percentuale

    return 50 // nessuna percentuale impostata ancora: default 50/50
  }

  // Ora asincrona: deve caricare le percentuali di divisione dal database.
  // Il debito nasce SOLO da spese condivise pagate da una persona (mai da spese private,
  // mai da spese pagate dal conto comune) — vedi "Principi di base" nello spec.
  const calcola = async (spese: any[], members: any[], householdId: string) => {
    if (members.length < 2) return null

    const { data: percentualiData } = await (supabase as any)
      .from('divisione_percentuali')
      .select('user_id, categoria_id, percentuale, decorrenza')
      .eq('household_id', householdId)

    const percentuali: Percentuale[] = percentualiData || []

    const totals: Record<string, number> = {}
    members.forEach(m => { totals[m.user_id] = 0 })

    for (const s of spese) {
      if (s.arch) continue
      if (s.ambito !== 'condivisa') continue
      if (s.pagatore_tipo !== 'membro' || !s.chi_paga) continue // pagata dal comune: nessun debito

      const percPagante = percentualeAllaData(percentuali, s.chi_paga, s.categoria_id, s.data)
      const quotaPagante = s.importo * (percPagante / 100)
      const quotaAltri = s.importo - quotaPagante

      members.forEach(m => {
        if (m.user_id !== s.chi_paga) {
          // per 2 membri la quota "altri" coincide con la quota dell'unico altro membro;
          // per 3+ membri questo andrebbe ripensato (saldo a matrice, già segnato come v2 nello spec)
          totals[s.chi_paga] = (totals[s.chi_paga] ?? 0) + quotaAltri
          totals[m.user_id] = (totals[m.user_id] ?? 0) - quotaAltri
        }
      })
    }

    return totals
  }

  const descrizione = (totals: Record<string, number> | null, members: any[]) => {
    if (!totals || members.length < 2) return []
    const results: { da: string, a: string, importo: number }[] = []

    members.forEach(m => {
      const saldo = totals[m.user_id] ?? 0
      if (saldo < -0.01) {
        const creditore = members.find(x => (totals[x.user_id] ?? 0) > 0.01)
        if (creditore) {
          results.push({
            da: m.display_name,
            a: creditore.display_name,
            importo: Math.round(Math.abs(saldo) * 100) / 100
          })
        }
      }
    })

    return results
  }

  return { calcola, descrizione, percentualeAllaData }
}