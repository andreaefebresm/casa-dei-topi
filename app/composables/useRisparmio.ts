// Regole del risparmio condivise da Io e Risparmio.
export interface ImpostazioniRisparmio {
  pct: number | null        // obiettivo in % delle entrate (al netto dell'IVA)
  mensile: number | null    // obiettivo in euro al mese
  impostePct: number        // imposte stimate sull'imponibile (partita IVA)
}

export const useRisparmio = () => {
  const supabase = useSupabaseClient() as any

  async function leggiImpostazioni(householdId: string, userId: string): Promise<ImpostazioniRisparmio> {
    let { data, error } = await supabase.from('household_members')
      .select('risparmio_pct, risparmio_mensile, accantonamento_pct')
      .eq('household_id', householdId).eq('user_id', userId).maybeSingle()
    if (error) {
      // colonna risparmio_pct non ancora creata
      ;({ data } = await supabase.from('household_members')
        .select('risparmio_mensile, accantonamento_pct')
        .eq('household_id', householdId).eq('user_id', userId).maybeSingle())
    }
    const n = (v: any) => (v === null || v === undefined || v === '' ? null : Number(v))
    return {
      pct: n(data?.risparmio_pct),
      mensile: n(data?.risparmio_mensile),
      impostePct: Number(data?.accantonamento_pct) || 0
    }
  }

  // obiettivo del mese in euro: in percentuale si calcola sulle entrate nette del mese
  const targetMese = (imp: ImpostazioniRisparmio, entrateNetteMese: number) =>
    imp.pct !== null && imp.pct > 0 ? Math.round(entrateNetteMese * imp.pct) / 100 : (imp.mensile ?? 0)

  // quanto proporre di mettere da parte quando arriva un'entrata
  function proposta(e: { importo: number; iva: number }, imp: ImpostazioniRisparmio, ancoraDaMettere: number) {
    const netto = Math.max(0, e.importo - (e.iva || 0))
    const tuo = imp.pct !== null && imp.pct > 0
      ? Math.round(netto * imp.pct) / 100
      : Math.max(0, Math.min(ancoraDaMettere, netto))
    const tasse = (e.iva || 0) + Math.round(netto * imp.impostePct) / 100
    return { tuo: Math.round(tuo), tasse: Math.round(tasse) }
  }

  // data dell'ultimo "siamo pari" (null se non c'è o se la tabella non esiste ancora)
  async function ultimoPareggio(householdId: string): Promise<{ data: string | null; disponibile: boolean }> {
    const { data, error } = await supabase.from('pareggi').select('data')
      .eq('household_id', householdId).order('data', { ascending: false }).limit(1)
    if (error) return { data: null, disponibile: false }
    return { data: data?.[0]?.data ?? null, disponibile: true }
  }

  return { leggiImpostazioni, targetMese, proposta, ultimoPareggio }
}
