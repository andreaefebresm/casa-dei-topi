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

  // Percentuale in vigore per un utente alla DATA DELLA SPESA, con override per categoria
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

    return 50
  }

  // totals: positivo = creditore, negativo = debitore.
  // Debiti: (1) spese condivise pagate da una persona, divise per percentuale;
  //         (2) spese private pagate da una persona per un'altra: il beneficiario deve l'intero importo.
  // Pagamenti: tabella regolamenti.
  const calcola = async (spese: any[], members: any[], householdId: string) => {
    if (members.length < 2) return null

    const { data: percentualiData } = await (supabase as any)
      .from('divisione_percentuali')
      .select('user_id, categoria_id, percentuale, decorrenza')
      .eq('household_id', householdId)
    const percentuali: Percentuale[] = percentualiData || []

    const { data: regolamentiData } = await (supabase as any)
      .from('regolamenti')
      .select('da_user, a_user, importo')
      .eq('household_id', householdId)

    const totals: Record<string, number> = {}
    members.forEach(m => { totals[m.user_id] = 0 })

    for (const s of spese) {
      if (s.arch) continue
      if (s.pagatore_tipo !== 'membro' || !s.chi_paga) continue
      const importo = Number(s.importo)

      if (s.ambito === 'condivisa') {
        const percPagante = percentualeAllaData(percentuali, s.chi_paga, s.categoria_id, s.data)
        const quotaAltri = importo - importo * (percPagante / 100)

        members.forEach(m => {
          if (m.user_id !== s.chi_paga) {
            totals[s.chi_paga] = (totals[s.chi_paga] ?? 0) + quotaAltri
            totals[m.user_id] = (totals[m.user_id] ?? 0) - quotaAltri
          }
        })
      } else if (s.ambito === 'privata') {
        // privata pagata per un altro membro: debito intero del beneficiario
        const beneficiario: string | undefined = s.spesa_per
        if (!beneficiario || beneficiario === 'comune' || beneficiario === s.chi_paga) continue
        if (!(beneficiario in totals)) continue
        totals[s.chi_paga] = (totals[s.chi_paga] ?? 0) + importo
        totals[beneficiario] = (totals[beneficiario] ?? 0) - importo
      }
    }

    // chi paga un regolamento riduce il proprio debito: da sale, a scende
    for (const r of (regolamentiData || [])) {
      totals[r.da_user] = (totals[r.da_user] ?? 0) + Number(r.importo)
      totals[r.a_user] = (totals[r.a_user] ?? 0) - Number(r.importo)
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
