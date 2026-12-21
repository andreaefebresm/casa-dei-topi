// Le spese private diventano "Visibili" solo con il sì di tutte e due le persone; per nasconderle ne basta una.
// Ogni funzione restituisce l'errore, o '' se è andata bene.
export const useVisibilita = () => {
  const supabase = useSupabaseClient() as any
  const { household, loadHousehold } = useHousehold()

  async function chiama(funzione: string, altro: Record<string, any> = {}): Promise<string> {
    const { error } = await supabase.rpc(funzione, { p_household: household.value?.id, ...altro })
    await loadHousehold()
    // PGRST202: la funzione non c'è ancora
    if (error) return error.code === 'PGRST202' ? 'Prima serve l\'aggiornamento del database.' : error.message
    return ''
  }

  return {
    chiediVisibili: () => chiama('chiedi_visibili'),
    accettaVisibili: () => chiama('chiedi_visibili', { p_accetta: true }),
    annullaVisibili: () => chiama('annulla_visibili'),
    nascondiPrivate: () => chiama('nascondi_private')
  }
}
