export interface Conto {
  id: string
  user_id: string | null
  tipo: 'corrente' | 'risparmio' | 'comune' | 'buoni'
  nome: string
  saldo_iniziale: number
  data_saldo: string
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

  async function caricaConti(householdId: string, userId: string): Promise<Conto[]> {
    const { data, error } = await supabase.from('conti').select('*')
      .eq('household_id', householdId).eq('user_id', userId)
    if (error) throw error
    return (data || []).map((c: any) => ({ ...c, saldo_iniziale: Number(c.saldo_iniziale) }))
  }

  // saldo = saldo iniziale + movimenti DOPO la data del saldo (il saldo vale a fine giornata)
  // Una spesa o un'entrata senza conto_id appartiene al day by day; con conto_id appartiene a quel conto.
  async function saldoConto(c: Conto, userId: string, householdId: string): Promise<{ saldo: number; ultimo: string }> {
    let saldo = c.saldo_iniziale
    // un'entrata con data futura non è ancora sul conto
    const oggi = new Date().toLocaleDateString('sv-SE')

    const sulConto = (q: any) =>
      c.tipo === 'buoni' ? q.eq('conto_id', c.id) : q.or(`conto_id.is.null,conto_id.eq.${c.id}`)

    if (c.tipo === 'corrente' || c.tipo === 'buoni') {
      const [guadagni, spese, regolamenti] = await Promise.all([
        leggi((x, y) => sulConto(supabase.from('guadagni').select('id, importo')
          .eq('household_id', householdId).eq('chi_guadagna', userId).gt('data', c.data_saldo).lte('data', oggi))
          .order('id').range(x, y)),
        leggi((x, y) => sulConto(supabase.from('spese').select('id, importo')
          .eq('household_id', householdId).eq('pagatore_tipo', 'membro').eq('chi_paga', userId)
          .gt('data', c.data_saldo))
          .order('id').range(x, y)),
        // i regolamenti con il partner passano solo dal day by day
        c.tipo === 'corrente'
          ? leggi((x, y) => supabase.from('regolamenti').select('id, da_user, a_user, importo')
              .eq('household_id', householdId).gt('data', c.data_saldo)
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
        .or(`da_conto.eq.${c.id},a_conto.eq.${c.id}`).gt('data', c.data_saldo)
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

  return { caricaConti, saldoConto }
}
