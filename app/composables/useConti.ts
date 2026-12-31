export interface Conto {
  id: string
  user_id: string | null
  tipo: 'corrente' | 'risparmio' | 'comune' | 'buoni' | 'altro'
  nome: string
  saldo_iniziale: number
  data_saldo: string
  nel_disponibile?: boolean // solo 'altro': conta in "Puoi spendere"
  chiuso?: boolean          // tolto dall'elenco, i movimenti restano
}

export const useConti = () => {
  const supabase = useSupabaseClient() as any

  // Supabase restituisce al massimo 1000 righe per richiesta
  async function leggi(costruisci: (da: number, a: number) => any): Promise<any[]> {
    const righe: any[] = []
    for (let da = 0; ; da += 1000) {
      const { data, error } = await costruisci(da, da + 999)
      if (error) throw error
      if (!data) break
      righe.push(...data)
      if (data.length < 1000) break
    }
    return righe
  }

  // i conti chiusi servono solo dove si mostrano i movimenti vecchi
  async function caricaConti(householdId: string, userId: string, ancheChiusi = false): Promise<Conto[]> {
    const { data, error } = await supabase.from('conti').select('*')
      .eq('household_id', householdId).eq('user_id', userId)
    if (error) throw error
    return (data || [])
      .filter((c: any) => ancheChiusi || !c.chiuso)
      .map((c: any) => ({ ...c, saldo_iniziale: Number(c.saldo_iniziale) }))
      .sort((a: Conto, b: Conto) => a.nome.localeCompare(b.nome))
  }

  // i buoni pasto non sono soldi: le entrate sui buoni restano fuori da obiettivi e tasse,
  // quelle su qualsiasi altro conto contano
  async function nonSuiBuoni(householdId: string, userId: string): Promise<(r: any) => boolean> {
    const buoni = new Set((await caricaConti(householdId, userId, true)).filter(c => c.tipo === 'buoni').map(c => c.id))
    return r => !r.conto_id || !buoni.has(r.conto_id)
  }

  // saldo = saldo iniziale + movimenti DOPO la data del saldo (il saldo vale a fine giornata)
  // Una spesa o un'entrata senza conto_id appartiene al day by day; con conto_id appartiene a quel conto.
  async function saldoConto(c: Conto, userId: string, householdId: string): Promise<{ saldo: number; ultimo: string }> {
    let saldo = c.saldo_iniziale
    // quello che ha una data futura (entrate, spese, pagamenti, spostamenti) non ha ancora toccato il conto
    const oggi = new Date().toLocaleDateString('sv-SE')

    const sulConto = (q: any) =>
      c.tipo === 'corrente' ? q.or(`conto_id.is.null,conto_id.eq.${c.id}`) : q.eq('conto_id', c.id)

    if (c.tipo === 'corrente' || c.tipo === 'buoni' || c.tipo === 'altro') {
      const [guadagni, spese, regolamenti] = await Promise.all([
        leggi((x, y) => sulConto(supabase.from('guadagni').select('id, importo')
          .eq('household_id', householdId).eq('chi_guadagna', userId).gt('data', c.data_saldo).lte('data', oggi))
          .order('id').range(x, y)),
        leggi((x, y) => sulConto(supabase.from('spese').select('id, importo')
          .eq('household_id', householdId).eq('pagatore_tipo', 'membro').eq('chi_paga', userId)
          .gt('data', c.data_saldo).lte('data', oggi))
          .order('id').range(x, y)),
        // i regolamenti con il partner passano solo dal day by day
        c.tipo === 'corrente'
          ? leggi((x, y) => supabase.from('regolamenti').select('id, da_user, a_user, importo')
              .eq('household_id', householdId).gt('data', c.data_saldo).lte('data', oggi)
              .or(`da_user.eq.${userId},a_user.eq.${userId}`).order('id').range(x, y))
          : Promise.resolve([] as any[])
      ])
      for (const g of guadagni) saldo += Number(g.importo)
      for (const s of spese) saldo -= Number(s.importo)
      // chi paga un regolamento scende, chi lo riceve sale
      for (const r of regolamenti) saldo += (r.a_user === userId ? 1 : -1) * Number(r.importo)
    }

    const [trasferimenti, rettifiche] = await Promise.all([
      leggi((x, y) => supabase.from('trasferimenti').select('id, da_conto, a_conto, importo')
        .or(`da_conto.eq.${c.id},a_conto.eq.${c.id}`).gt('data', c.data_saldo).lte('data', oggi)
        .order('id').range(x, y)),
      leggi((x, y) => supabase.from('rettifiche').select('id, importo, data')
        .eq('conto_id', c.id).order('id').range(x, y))
    ])
    for (const t of trasferimenti) saldo += (t.a_conto === c.id ? 1 : -1) * Number(t.importo)
    let ultimo = c.data_saldo
    for (const r of rettifiche) {
      saldo += Number(r.importo)
      if (r.data > ultimo) ultimo = r.data
    }
    return { saldo, ultimo }
  }

  return { caricaConti, nonSuiBuoni, saldoConto }
}
