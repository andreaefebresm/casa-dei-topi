import { useRicorrenti } from '~/composables/useRicorrenti'

// Suggerimenti di ricorrenti dai movimenti degli ultimi mesi.
// Si guardano solo: spese condivise, le mie spese private, le mie entrate. Mai i buoni pasto.
export const useRicorrenzeProbabili = () => {
  const supabase = useSupabaseClient() as any
  const { dopo, prossimaDopoOggi } = useRicorrenti()
  const CHIAVE_LOCALE = 'grana-ricorrenti-scartate'

  const daLocale = (): string[] => {
    try { return JSON.parse(localStorage.getItem(CHIAVE_LOCALE) || '[]') } catch { return [] }
  }

  async function leggiScartate(householdId: string): Promise<Set<string>> {
    const s = new Set<string>(daLocale())
    const { data, error } = await supabase.from('ricorrenti_scartate').select('chiave').eq('household_id', householdId)
    if (!error) for (const r of data || []) s.add(r.chiave)
    return s
  }

  async function leggiTutto(costruisci: (da: number, a: number) => any): Promise<any[]> {
    const righe: any[] = []
    for (let da = 0; ; da += 1000) {
      const { data, error } = await costruisci(da, da + 999)
      if (error) throw error
      righe.push(...(data || []))
      if (!data || data.length < 1000) break
    }
    return righe
  }

  async function carica(householdId: string, mioId: string): Promise<RicorrenzaProbabile[]> {
    const d = new Date()
    const k = d.getFullYear() * 12 + d.getMonth() - SOGLIE.mesiIndietro
    const dal = `${Math.floor(k / 12)}-${String((k % 12) + 1).padStart(2, '0')}-01`

    // select('*'): conto_id e ricorrente_id potrebbero non esserci in tutti i database
    const [spese, guadagni, note, scartate] = await Promise.all([
      leggiTutto((x, y) => supabase.from('spese')
        .select('*')
        .eq('household_id', householdId).gte('data', dal).order('id').range(x, y)),
      leggiTutto((x, y) => supabase.from('guadagni')
        .select('*')
        .eq('household_id', householdId).eq('chi_guadagna', mioId).gte('data', dal).order('id').range(x, y)),
      supabase.from('ricorrenti').select('tipo, descrizione, categoria_id, importo')
        .eq('household_id', householdId).then((r: any) => r.data || []),
      leggiScartate(householdId)
    ])

    const movimenti: MovimentoStorico[] = [
      ...spese
        .filter((s: any) => !s.conto_id && (s.ambito !== 'privata' || s.chi_paga === mioId || s.created_by === mioId))
        .map((s: any) => ({
          tipo: 'spesa' as const, data: s.data, importo: Number(s.importo), descrizione: s.descrizione,
          categoria_id: s.categoria_id, chi: s.chi_paga, pagatore_tipo: s.pagatore_tipo, ambito: s.ambito,
          spesa_per: s.spesa_per, ricorrente_id: s.ricorrente_id
        })),
      ...guadagni
        .filter((g: any) => !g.conto_id)
        .map((g: any) => ({
          tipo: 'guadagno' as const, data: g.data, importo: Number(g.importo), descrizione: g.descrizione,
          categoria_id: g.categoria_id, chi: g.chi_guadagna, iva: Number(g.iva) || 0, ricorrente_id: g.ricorrente_id
        }))
    ]

    const trovate = trovaRicorrenzeProbabili(movimenti, note, new Set())
    const impronte = await Promise.all(trovate.map(t => improntaChiave(t.chiave)))
    return trovate.filter((_, i) => !scartate.has(impronte[i]!))
  }

  // "Non lo è": non si propone più, per tutti e due (sul telefono, se la tabella non c'è ancora)
  async function scarta(householdId: string, r: RicorrenzaProbabile) {
    const impronta = await improntaChiave(r.chiave)
    const { error } = await supabase.from('ricorrenti_scartate')
      .upsert({ household_id: householdId, chiave: impronta }, { onConflict: 'household_id,chiave', ignoreDuplicates: true })
    if (error) {
      const l = daLocale()
      if (!l.includes(impronta)) localStorage.setItem(CHIAVE_LOCALE, JSON.stringify([...l, impronta]))
    }
  }

  // la prima occorrenza nuova: dopo l'ultima registrata e mai nel passato (niente mesi arretrati)
  const primaProssima = (r: RicorrenzaProbabile) => {
    const a = prossimaDopoOggi(r.giorno)
    const b = dopo(r.ultimaData, r.giorno)
    return a > b ? a : b
  }

  async function conferma(householdId: string, userId: string, r: RicorrenzaProbabile) {
    const comune = r.tipo === 'spesa' && r.pagatore_tipo === 'comune'
    const { error } = await supabase.from('ricorrenti').insert({
      household_id: householdId,
      tipo: r.tipo,
      importo: r.importo,
      iva: r.tipo === 'guadagno' ? r.iva : 0,
      categoria_id: r.categoria_id,
      descrizione: r.descrizione,
      giorno: r.giorno,
      prossima: primaProssima(r),
      pagatore_tipo: r.tipo === 'spesa' ? (comune ? 'comune' : 'membro') : 'membro',
      chi_paga: comune ? null : r.chi,
      ambito: r.tipo === 'spesa' ? (r.ambito || 'condivisa') : null,
      spesa_per: r.tipo === 'spesa' ? r.spesa_per : null,
      created_by: userId
    })
    if (error) throw error
  }

  return { carica, scarta, conferma, primaProssima }
}
