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
  const oggiStr = () => new Date().toLocaleDateString('sv-SE')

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
  // Le date future non contano: una spesa sposta l'equilibrio dal giorno in cui esce.
  // dal: data dell'ultimo "siamo pari" (escluso). Conta solo quello che è successo dopo.
  const calcola = async (spese: any[], members: any[], householdId: string, dal: string | null = null) => {
    if (members.length < 2) return null

    const { data: percentualiData } = await (supabase as any)
      .from('divisione_percentuali')
      .select('user_id, categoria_id, percentuale, decorrenza')
      .eq('household_id', householdId)
    const percentuali: Percentuale[] = percentualiData || []

    const { data: regolamentiData } = await (supabase as any)
      .from('regolamenti')
      .select('da_user, a_user, importo, data')
      .eq('household_id', householdId)

    const oggi = oggiStr()
    const totals: Record<string, number> = {}
    members.forEach(m => { totals[m.user_id] = 0 })

    for (const s of spese) {
      if (s.data > oggi || (dal && s.data <= dal)) continue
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
      if (r.data > oggi || (dal && r.data <= dal)) continue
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

  // tutte le spese già uscite che possono creare un debito tra i due, a blocchi da 1000 (limite di Supabase)
  const leggiSpese = async (householdId: string, dal: string | null = null): Promise<any[]> => {
    const righe: any[] = []
    for (let da = 0; ; da += 1000) {
      let q = (supabase as any).from('spese')
        .select('id, data, importo, categoria_id, descrizione, ambito, pagatore_tipo, chi_paga, spesa_per, created_by, rivelata')
        .eq('household_id', householdId).lte('data', oggiStr())
      if (dal) q = q.gt('data', dal)
      const { data, error } = await q.order('data', { ascending: false }).order('id').range(da, da + 999)
      if (error || !data) break
      righe.push(...data)
      if (data.length < 1000) break
    }
    return righe
  }

  // quanto una spesa sposta l'equilibrio a favore di "io" (positivo = l'altro ti deve di più)
  const effetto = (s: any, io: string, percentuali: Percentuale[]): number => {
    if (s.pagatore_tipo !== 'membro' || !s.chi_paga) return 0
    const importo = Number(s.importo)
    if (s.ambito === 'condivisa') {
      const quotaAltri = importo - importo * (percentualeAllaData(percentuali, s.chi_paga, s.categoria_id, s.data) / 100)
      return s.chi_paga === io ? quotaAltri : -quotaAltri
    }
    if (s.ambito === 'privata' && s.spesa_per && s.spesa_per !== 'comune' && s.spesa_per !== s.chi_paga) {
      if (s.chi_paga === io) return importo
      if (s.spesa_per === io) return -importo
    }
    return 0
  }

  return { calcola, descrizione, percentualeAllaData, leggiSpese, effetto }
}
