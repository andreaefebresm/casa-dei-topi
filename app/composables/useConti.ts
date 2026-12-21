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
  const pad = (n: number) => String(n).padStart(2, '0')
  // chiave mese assoluta ↔ "YYYY-MM-01" (niente fusi orari)
  const chiaveMese = (d: string) => Number(d.slice(0, 4)) * 12 + Number(d.slice(5, 7)) - 1
  const dataMese = (k: number) => `${Math.floor(k / 12)}-${pad((k % 12) + 1)}-01`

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

    const sulConto = (q: any) =>
      c.tipo === 'corrente' ? q.or(`conto_id.is.null,conto_id.eq.${c.id}`) : q.eq('conto_id', c.id)

    if (c.tipo === 'corrente' || c.tipo === 'buoni' || c.tipo === 'altro') {
      const [guadagni, spese, regolamenti] = await Promise.all([
        leggi((x, y) => sulConto(supabase.from('guadagni').select('id, importo')
          .eq('household_id', householdId).eq('chi_guadagna', userId).gt('data', c.data_saldo))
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

  // Disponibile = saldo day by day + altri conti che contano − fisse ancora da pagare − risparmio ancora da trasferire
  async function calcolaDisponibile(p: {
    householdId: string
    userId: string
    saldoCorrente: number
    altri: { id: string; nome: string; saldo: number }[] // altri conti che contano in "Puoi spendere"
    contoRisparmioId: string | null
    fisse: { id: string; name: string }[]
    risparmioTarget: number
    fondi?: string[] // categorie con ruolo risparmio: versamenti in fondi e polizze
  }) {
    const fondi = new Set(p.fondi ?? [])
    const oggi = new Date()
    const oggiStr = oggi.toLocaleDateString('sv-SE')
    const cur = oggi.getFullYear() * 12 + oggi.getMonth()
    const inizioMese = dataMese(cur)
    const inizioProssimo = dataMese(cur + 1)

    // mesi completi di storico disponibili (al massimo 3, il corrente escluso)
    const { data: primo } = await supabase.from('spese').select('data')
      .eq('household_id', p.householdId).order('data', { ascending: true }).limit(1)
    const primoKey = primo?.[0] ? chiaveMese(primo[0].data) : cur
    const mesi = Math.max(0, cur - Math.max(primoKey, cur - 3))

    const dettaglio: { id: string; name: string; restante: number; esatta: boolean }[] = []

    if (p.fisse.length) {
      const ids = p.fisse.map(f => f.id)
      const [storico, questoMese, ricorrenti] = await Promise.all([
        mesi > 0
          ? leggi((x, y) => supabase.from('spese').select('id, importo, categoria_id')
              .eq('household_id', p.householdId).eq('pagatore_tipo', 'membro').eq('chi_paga', p.userId)
              .in('categoria_id', ids).gte('data', dataMese(cur - 3)).lt('data', inizioMese)
              .order('id').range(x, y))
          : Promise.resolve([] as any[]),
        leggi((x, y) => supabase.from('spese').select('id, importo, categoria_id')
          .eq('household_id', p.householdId).eq('pagatore_tipo', 'membro').eq('chi_paga', p.userId)
          .in('categoria_id', ids).gte('data', inizioMese).lt('data', inizioProssimo)
          .order('id').range(x, y)),
        supabase.from('ricorrenti').select('importo, categoria_id')
          .eq('household_id', p.householdId).eq('tipo', 'spesa').eq('attiva', true)
          .eq('chi_paga', p.userId).in('categoria_id', ids)
          .gt('prossima', oggiStr).lt('prossima', inizioProssimo)
          .then((r: any) => r.data || [])
      ])

      for (const f of p.fisse) {
        const tot = storico.filter((s: any) => s.categoria_id === f.id).reduce((a: number, s: any) => a + Number(s.importo), 0)
        const media = mesi > 0 ? tot / mesi : 0
        const pagato = questoMese.filter((s: any) => s.categoria_id === f.id).reduce((a: number, s: any) => a + Number(s.importo), 0)
        const inArrivo = ricorrenti.filter((r: any) => r.categoria_id === f.id).reduce((a: number, r: any) => a + Number(r.importo), 0)
        // con ricorrenze note in arrivo si usa l'importo esatto, altrimenti la media meno il già pagato
        const esatta = inArrivo > 0
        const restante = esatta ? inArrivo : Math.max(0, media - pagato)
        if (restante > 0) dettaglio.push({ id: f.id, name: f.name, restante, esatta })
      }
    }
    // i versamenti fissi nei fondi sono risparmio: non si contano due volte
    const fisseRestanti = dettaglio.filter(d => !fondi.has(d.id)).reduce((a, d) => a + d.restante, 0)
    const fondiRestanti = dettaglio.filter(d => fondi.has(d.id)).reduce((a, d) => a + d.restante, 0)

    // risparmio target meno quanto già spostato (al netto dei prelievi) questo mese
    let trasferito = 0
    if (p.contoRisparmioId && p.risparmioTarget > 0) {
      const t = await leggi((x, y) => supabase.from('trasferimenti').select('id, da_conto, a_conto, importo')
        .or(`da_conto.eq.${p.contoRisparmioId},a_conto.eq.${p.contoRisparmioId}`)
        .gte('data', inizioMese).order('id').range(x, y))
      for (const r of t) trasferito += (r.a_conto === p.contoRisparmioId ? 1 : -1) * Number(r.importo)
    }
    // versato questo mese in fondi e polizze: conta come risparmio
    let versatoFondi = 0
    if (fondi.size) {
      const v = await leggi((x, y) => supabase.from('spese').select('id, importo')
        .eq('household_id', p.householdId).eq('pagatore_tipo', 'membro').eq('chi_paga', p.userId)
        .in('categoria_id', [...fondi]).gte('data', inizioMese).lt('data', inizioProssimo)
        .order('id').range(x, y))
      versatoFondi = v.reduce((a: number, r: any) => a + Number(r.importo), 0)
    }
    trasferito += versatoFondi
    // da tenere da parte: il target che manca, ma almeno i versamenti fissi nei fondi ancora da fare
    const risparmioAncora = Math.max(Math.max(0, p.risparmioTarget - trasferito), fondiRestanti)

    const saldoAltri = p.altri.reduce((a, c) => a + c.saldo, 0)

    return {
      saldo: p.saldoCorrente,
      altri: p.altri,
      fisseRestanti,
      dettaglio: dettaglio.filter(d => !fondi.has(d.id)),
      versatoFondi,
      risparmioTarget: p.risparmioTarget,
      trasferito,
      risparmioAncora,
      mesiStorico: mesi,
      disponibile: p.saldoCorrente + saldoAltri - fisseRestanti - risparmioAncora
    }
  }

  return { caricaConti, nonSuiBuoni, saldoConto, calcolaDisponibile }
}
