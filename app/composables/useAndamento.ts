// Legge una volta le spese della casa e le dà già pronte per i confronti (pagina della categoria, «Il tuo anno»)
export const useAndamento = () => {
  const supabase = useSupabaseClient() as any
  const { household, members, loadHousehold } = useHousehold()
  const { percentualeAllaData } = useSaldo()

  const caricamento = ref(true)
  const errore = ref(false)
  const mioId = ref('')
  const spese = ref<any[]>([])
  const percentuali = ref<any[]>([])

  async function carica() {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      mioId.value = session?.user.id ?? ''
      if (!household.value) await loadHousehold()
      if (!household.value) return
      const hid = household.value.id
      const righe: any[] = []
      // Supabase restituisce al massimo 1000 righe per richiesta
      for (let da = 0; ; da += 1000) {
        const { data, error } = await supabase.from('spese').select('*, categories(*)')
          .eq('household_id', hid).order('data', { ascending: false }).order('id').range(da, da + 999)
        if (error) throw error
        righe.push(...(data ?? []))
        if ((data ?? []).length < 1000) break
      }
      const { data: p, error: ep } = await supabase.from('divisione_percentuali')
        .select('user_id, categoria_id, percentuale, decorrenza').eq('household_id', hid)
      if (ep) throw ep
      spese.value = righe
      percentuali.value = p ?? []
    } catch {
      errore.value = true
    } finally {
      caricamento.value = false
    }
  }

  const hasPartner = computed(() => members.value.length > 1)
  const altroNome = computed<string>(() => members.value.find((m: any) => m.user_id !== mioId.value)?.display_name || 'il partner')
  const voci = (vista: Vista): Voce[] => vociDi(spese.value, vista, mioId.value, s =>
    hasPartner.value ? percentualeAllaData(percentuali.value, mioId.value, s.categoria_id, s.data) : 100)

  return { carica, caricamento, errore, mioId, spese, hasPartner, altroNome, voci }
}

// la categoria scelta in fondo a «Il tuo anno»: resta su questo telefono, l'altra persona non la vede
export const useOcchio = () => {
  const chiave = (id: string) => `grana:occhio:${id}`
  const leggi = (id: string): string => {
    try { return localStorage.getItem(chiave(id)) ?? '' } catch { return '' }
  }
  const scrivi = (id: string, categoria: string) => {
    try { categoria ? localStorage.setItem(chiave(id), categoria) : localStorage.removeItem(chiave(id)) } catch { /* memoria non disponibile */ }
  }
  return { leggi, scrivi }
}
