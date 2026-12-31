import type { ImpostazioniRisparmio } from '~/composables/useRisparmio'

// Legge i dati e applica la regola di utils/puoiSpendere.ts

export interface EntrataDaConfermare { id: string; nome: string; importo: number; data: string }

const CHIAVE = 'grana-entrate-arrivate'
const GIORNI_CONFERMA = 7

export const usePuoiSpendere = () => {
  const supabase = useSupabaseClient() as any
  const { nonSuiBuoni } = useConti()
  const oggiStr = () => new Date().toLocaleDateString('sv-SE')

  // Supabase restituisce al massimo 1000 righe per richiesta
  async function leggi(costruisci: () => any): Promise<any[]> {
    const righe: any[] = []
    for (let da = 0; ; da += 1000) {
      const { data, error } = await costruisci().order('id').range(da, da + 999)
      if (error) throw error
      righe.push(...(data || []))
      if (!data || data.length < 1000) break
    }
    return righe
  }

  function arrivate(): string[] {
    try { return JSON.parse(localStorage.getItem(CHIAVE) || '[]') } catch { return [] }
  }
  function segnaArrivata(id: string) {
    try { localStorage.setItem(CHIAVE, JSON.stringify([...arrivate(), id].slice(-50))) } catch {}
  }
  // non è ancora arrivata: si sposta a domani, così resta fuori dal saldo e domani si richiede
  async function nonArrivata(id: string) {
    const { data, error } = await supabase.from('guadagni').update({ data: piuGiorni(oggiStr(), 1) }).eq('id', id).select('id')
    if (error || !data?.length) throw new Error(error?.message || 'Non riesco a spostare l\'entrata')
  }

  async function calcola(p: {
    householdId: string
    userId: string
    contoId: string // day by day
    saldo: number
    altri: { id: string; nome: string; saldo: number }[] // altri conti che contano in "Puoi spendere"
    risparmio: { id: string; saldo: number; data_saldo: string } | null
    categorie: any[]
    target: number
    imp: ImpostazioniRisparmio
  }) {
    const oggi = oggiStr()
    const inizioMese = primoDelMese(oggi)
    const spesa = p.categorie.filter((c: any) => c.type === 'spesa')
    const idsTasse = idsConRuolo(spesa, 'tasse')
    const idsFondi = idsConRuolo(spesa, 'risparmio')
    const nome = (id: string | null) => p.categorie.find((c: any) => c.id === id)?.name || 'Spesa'

    const mie = () => supabase.from('spese').select('*')
      .eq('household_id', p.householdId).eq('pagatore_tipo', 'membro').eq('chi_paga', p.userId)

    // il saldo si ferma a oggi: quello che è già registrato per dopo si toglie qui, una volta sola
    const contano = [p.contoId, ...p.altri.map(a => a.id)]
    const [primo, ricorrentiRaw, entrate, tassePagate, nonBuoni, speseFuture, trasfFuturi, regFuturi] = await Promise.all([
      supabase.from('spese').select('data').eq('household_id', p.householdId).order('data', { ascending: true }).limit(1)
        .then((r: any) => r.data?.[0]?.data as string | undefined),
      leggi(() => supabase.from('ricorrenti').select('*')
        .eq('household_id', p.householdId).eq('attiva', true).eq('chi_paga', p.userId)),
      leggi(() => supabase.from('guadagni').select('*').eq('household_id', p.householdId).eq('chi_guadagna', p.userId)),
      idsTasse.size ? leggi(() => mie().in('categoria_id', [...idsTasse]).lte('data', oggi)) : Promise.resolve([] as any[]),
      nonSuiBuoni(p.householdId, p.userId),
      leggi(() => mie().gt('data', oggi)),
      leggi(() => supabase.from('trasferimenti').select('id, da_conto, a_conto, importo, data')
        .in('da_conto', contano).gt('data', oggi)),
      leggi(() => supabase.from('regolamenti').select('id, importo, data')
        .eq('household_id', p.householdId).eq('da_user', p.userId).gt('data', oggi))
    ])
    const ricorrenti = ricorrentiRaw.map((r: any) => ({ ...r, importo: Number(r.importo) }))
    const ricEntrate = ricorrenti.filter((r: any) => r.tipo === 'guadagno')

    // ---------- tasse ----------
    const lavoro = entrateDaLavoro(entrate.filter((g: any) => nonBuoni(g) && g.data <= oggi), p.categorie)
    const fiscale = p.imp.profilo
      ? p.imp.profilo.regime !== 'nessuna'
      : p.imp.impostePct > 0 || lavoro.some((g: any) => Number(g.iva) > 0)
    const fondoAl = (prima: string | null) => fiscale
      ? calcolaFondo(lavoro.filter((g: any) => !prima || g.data < prima), p.imp,
          tassePagate.filter((s: any) => !prima || s.data < prima).reduce((a: number, s: any) => a + Number(s.importo), 0)).totale
      : 0

    // ---------- entrate ricorrenti registrate da sole: contano solo quando dici che sono arrivate ----------
    const viste = new Set(arrivate())
    const daRicorrente = (g: any) => ricEntrate.some((r: any) => 'ricorrente_id' in g
      ? g.ricorrente_id === r.id
      : g.categoria_id === r.categoria_id && Number(g.importo) === r.importo && Number(g.data.slice(8, 10)) === r.giorno)
    const recenti = entrate.filter((g: any) => !g.conto_id && g.data > piuGiorni(oggi, -GIORNI_CONFERMA) && daRicorrente(g) && !viste.has(String(g.id)))
    const daConfermare: EntrataDaConfermare[] = recenti.filter((g: any) => g.data <= oggi)
      .map((g: any) => ({ id: g.id, nome: g.descrizione || nome(g.categoria_id), importo: Number(g.importo), data: g.data }))
    const nonConfermate = daConfermare.reduce((a, g) => a + g.importo, 0)

    // ---------- spese da pagare ----------
    // le tasse della partita IVA le copre il fondo: non sono anche una spesa fissa
    const conta = (id: string) => !(fiscale && idsTasse.has(id))
    const fisse = spesa.filter((c: any) => c.fissa && !c.is_hidden && conta(c.id)).map((c: any) => ({ id: c.id, name: c.name }))
    const ricSpese = ricorrenti.filter((r: any) => r.tipo === 'spesa' && conta(r.categoria_id))
    const mesi = primo ? Math.max(0, Math.min(3, distanzaMesi(primo, oggi))) : 0
    const ids = [...new Set([...fisse.map((f: any) => f.id), ...idsFondi])]
    const spese = ids.length
      ? (await leggi(() => mie().in('categoria_id', ids).gte('data', primoDelMese(oggi, -3)))).map((s: any) => ({ ...s, importo: Number(s.importo) }))
      : []

    const orizzonte = trovaOrizzonte(oggi, ricEntrate,
      fisseAlMese({ oggi, fisse, ricorrenti: ricSpese, spese, mesi }), recenti.length > 0)
    const entroFine = (r: any) => r.data <= orizzonte.fine
    const usciteFuture = speseFuture.filter((s: any) => entroFine(s) && (!s.conto_id || contano.includes(s.conto_id)))
    // gli spostamenti tra conti che contano non cambiano niente; quelli verso il risparmio sono risparmio
    const spostamenti = trasfFuturi.filter((t: any) => entroFine(t) && !contano.includes(t.a_conto))
    const versoRisparmio = spostamenti.filter((t: any) => t.a_conto === p.risparmio?.id)
      .reduce((a: number, t: any) => a + Number(t.importo), 0)
    const future: VoceDaPagare[] = [
      ...usciteFuture.filter((s: any) => conta(s.categoria_id)).map((s: any) => ({
        id: `s${s.id}`, categoria: s.categoria_id, nome: s.descrizione || nome(s.categoria_id), restante: Number(s.importo), data: s.data
      })),
      ...spostamenti.filter((t: any) => t.a_conto !== p.risparmio?.id).map((t: any) => ({
        id: `t${t.id}`, categoria: null, nome: 'Spostamento tra i tuoi conti', restante: Number(t.importo), data: t.data
      })),
      ...regFuturi.filter(entroFine).map((r: any) => ({
        id: `r${r.id}`, categoria: null, nome: 'Pagamento tra voi', restante: Number(r.importo), data: r.data
      }))
    ]
    // tasse già in programma: le copre il fondo, si toglie solo la parte che lo supera
    const fondoAdesso = fondoAl(null)
    const tasseFuture = usciteFuture.filter((s: any) => !conta(s.categoria_id))
    const oltreFondo = tasseFuture.reduce((a: number, s: any) => a + Number(s.importo), 0) - Math.max(0, fondoAdesso)
    if (oltreFondo > 0.005) future.push({
      id: 'tasse-oltre', categoria: null, nome: 'Tasse oltre il fondo', restante: oltreFondo, data: tasseFuture.map((s: any) => s.data).sort()[0]
    })
    const voci = daPagare({ oggi, fine: orizzonte.fine, fisse, ricorrenti: ricSpese, spese, future, mesi, nomeCategoria: nome })
    // i versamenti fissi nei fondi sono risparmio: non si contano due volte
    const eFondo = (v: VoceDaPagare) => !!v.categoria && idsFondi.has(v.categoria)
    const dettaglio = voci.filter(v => !eFondo(v))
    const fisseRestanti = dettaglio.reduce((a, v) => a + v.restante, 0)
    const fondiRestanti = voci.filter(eFondo).reduce((a, v) => a + v.restante, 0)
    const versatoFondi = spese.filter((s: any) => idsFondi.has(s.categoria_id) && s.data >= inizioMese && s.data <= oggi)
      .reduce((a: number, s: any) => a + s.importo, 0)

    // ---------- risparmio ----------
    let spostati = 0
    if (p.risparmio) {
      const id = p.risparmio.id
      const t = await leggi(() => supabase.from('trasferimenti').select('id, da_conto, a_conto, importo')
        .or(`da_conto.eq.${id},a_conto.eq.${id}`).gte('data', inizioMese).gt('data', p.risparmio!.data_saldo).lte('data', oggi))
      for (const r of t) spostati += (r.a_conto === id ? 1 : -1) * Number(r.importo)
    }
    const daParte = daMettereDaParte({
      target: p.target, spostati, versatoFondi, fondiRestanti, versoRisparmio,
      saldoRisparmio: p.risparmio?.saldo ?? 0, fondoAdesso, fondoInizioMese: fondoAl(inizioMese)
    })

    return {
      saldo: p.saldo, altri: p.altri, daConfermare, nonConfermate, orizzonte,
      dettaglio, fisseRestanti, haFisse: fisse.length > 0,
      tasseAncora: daParte.tasse, risparmioAncora: daParte.risparmio, versatoFondi,
      disponibile: p.saldo + p.altri.reduce((a, c) => a + c.saldo, 0) - nonConfermate - fisseRestanti - daParte.tasse - daParte.risparmio
    }
  }

  return { calcola, segnaArrivata, nonArrivata }
}
