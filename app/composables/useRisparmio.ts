import type { ProfiloFiscale } from '~/utils/stimaTasse'

// Regole del risparmio condivise da Io e Risparmio.
export interface ImpostazioniRisparmio {
  pct: number | null        // obiettivo in % delle entrate (al netto dell'IVA)
  mensile: number | null    // obiettivo in euro al mese
  impostePct: number        // imposte + contributi stimati sull'imponibile (partita IVA), in %
  profilo: ProfiloFiscale | null // se c'è, impostePct è calcolata dall'app
}

export interface Fondo {
  iva: number      // IVA incassata
  imposte: number  // imposte + contributi stimati, anno per anno
  pagato: number   // spese in categoria Tasse
  totale: number   // quanto tenere da parte adesso
}

const nettoIva = (g: any) => Number(g.importo) - (Number(g.iva) || 0)

// aliquota da proporre per ogni entrata: quella media sugli incassi degli ultimi 12 mesi
export function aliquotaDaProfilo(p: ProfiloFiscale, entrate: { importo: any; iva: any; data: string }[]) {
  const d = new Date(); d.setFullYear(d.getFullYear() - 1)
  const da = d.toLocaleDateString('sv-SE')
  const ricavi = entrate.filter(g => g.data > da).reduce((a, g) => a + nettoIva(g), 0)
  // senza incassi recenti si usa una base indicativa, così la proposta non è zero
  return stimaTasse(ricavi > 0 ? ricavi : 30000, p).aliquota
}

// fondo tasse: IVA incassata + imposte stimate (calcolate anno per anno) − tasse già pagate
export function calcolaFondo(entrate: { importo: any; iva: any; data: string }[], imp: ImpostazioniRisparmio, pagato: number): Fondo {
  let iva = 0
  // senza partita IVA non c'è niente da versare
  if (imp.profilo?.regime === 'nessuna') return { iva: 0, imposte: 0, pagato, totale: 0 }
  const perAnno = new Map<string, number>()
  for (const g of entrate) {
    iva += Number(g.iva) || 0
    // imposte solo sulle entrate di quando la partita IVA era aperta
    if (imp.profilo && !inPeriodo(imp.profilo, g.data)) continue
    const a = g.data.slice(0, 4)
    perAnno.set(a, (perAnno.get(a) ?? 0) + nettoIva(g))
  }
  let imposte = 0
  for (const ricavi of perAnno.values()) {
    imposte += imp.profilo ? stimaTasse(ricavi, imp.profilo).totale : ricavi * imp.impostePct / 100
  }
  return { iva, imposte, pagato, totale: iva + imposte - pagato }
}

export const useRisparmio = () => {
  const supabase = useSupabaseClient() as any
  const { nonSuiBuoni } = useConti()

  async function leggiImpostazioni(householdId: string, userId: string): Promise<ImpostazioniRisparmio> {
    let { data, error } = await supabase.from('household_members')
      .select('risparmio_pct, risparmio_mensile, accantonamento_pct, profilo_fiscale')
      .eq('household_id', householdId).eq('user_id', userId).maybeSingle()
    if (error) {
      // colonna profilo_fiscale non ancora creata
      ;({ data, error } = await supabase.from('household_members')
        .select('risparmio_pct, risparmio_mensile, accantonamento_pct')
        .eq('household_id', householdId).eq('user_id', userId).maybeSingle())
    }
    if (error) {
      // colonna risparmio_pct non ancora creata
      ;({ data } = await supabase.from('household_members')
        .select('risparmio_mensile, accantonamento_pct')
        .eq('household_id', householdId).eq('user_id', userId).maybeSingle())
    }
    const n = (v: any) => (v === null || v === undefined || v === '' ? null : Number(v))
    const profilo = leggiProfilo(data?.profilo_fiscale)
    let impostePct = Number(data?.accantonamento_pct) || 0
    if (profilo) {
      const d = new Date(); d.setFullYear(d.getFullYear() - 1)
      const { data: g } = await supabase.from('guadagni').select('importo, iva, data, conto_id')
        .eq('household_id', householdId).eq('chi_guadagna', userId).gt('data', d.toLocaleDateString('sv-SE'))
      const conta = await nonSuiBuoni(householdId, userId).catch(() => (r: any) => !r.conto_id)
      impostePct = attivaOggi(profilo)
        ? aliquotaDaProfilo(profilo, (g || []).filter((r: any) => conta(r) && inPeriodo(profilo, r.data)))
        : 0
    }
    return { pct: n(data?.risparmio_pct), mensile: n(data?.risparmio_mensile), impostePct, profilo }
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
    const iva = imp.profilo?.regime === 'nessuna' ? 0 : (e.iva || 0)
    const tasse = iva + Math.round(netto * imp.impostePct) / 100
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
