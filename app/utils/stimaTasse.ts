// Stima di imposte e contributi per chi ha la partita IVA (persona fisica, Italia).
// È una stima: non conosce detrazioni personali, crediti, acconti già versati, ISA.
// Valori 2026: IRPEF 23% / 33% / 43% (Legge di Bilancio 2026), INPS Gestione Separata 26,07%
// con massimale 122.295 € (circolare INPS n. 8/2026). Da aggiornare ogni anno.

// 'nessuna' = non ho la partita IVA (né adesso né prima): niente tasse da mettere da parte
export type Regime = 'forfettario' | 'ordinario' | 'manuale' | 'nessuna'

export interface ProfiloFiscale {
  regime: Regime
  coeff: number        // forfettario: coefficiente di redditività in % (78 per i professionisti)
  aliquota: number     // forfettario: imposta sostitutiva, 5 (primi 5 anni) o 15
  cassa: 'gs' | 'altra'
  cassaPct: number     // contributi in % se "altra" cassa
  costiPct: number     // ordinario: spese di lavoro deducibili, in % dei ricavi
  manualePct: number   // manuale: imposte + contributi in % dell'imponibile
  // periodi con la partita IVA aperta (date "YYYY-MM-DD", null = senza limite).
  // Assente = sempre aperta (profili salvati prima dei periodi).
  periodi?: { dal: string | null; al: string | null }[]
}

// la partita IVA era aperta in quella data?
export const inPeriodo = (p: ProfiloFiscale, data: string) =>
  p.regime !== 'nessuna' && (!p.periodi || p.periodi.some(x => (!x.dal || x.dal <= data) && (!x.al || x.al >= data)))

export const attivaOggi = (p: ProfiloFiscale) => inPeriodo(p, new Date().toLocaleDateString('sv-SE'))

// se adesso è chiusa: il primo giorno senza partita IVA (il giorno dopo la fine dell'ultimo periodo)
export function chiusaIl(p: ProfiloFiscale): string | null {
  if (p.regime === 'nessuna') return null
  const al = attivaOggi(p) || !p.periodi?.length ? null : p.periodi[p.periodi.length - 1]!.al
  if (!al) return null
  const d = new Date(`${al}T12:00:00`)
  d.setDate(d.getDate() + 1)
  return d.toLocaleDateString('sv-SE')
}

export const PROFILO_VUOTO: ProfiloFiscale = {
  regime: 'forfettario', coeff: 78, aliquota: 15, cassa: 'gs', cassaPct: 0, costiPct: 0, manualePct: 0
}

export const GS_PCT = 26.07
export const GS_MASSIMALE = 122295
export const ADDIZIONALI_PCT = 2 // regionale + comunale, media approssimativa

const SCAGLIONI: [number, number][] = [[28000, 23], [50000, 33], [Infinity, 43]]

export interface Stima {
  reddito: number      // base su cui si calcolano i contributi
  contributi: number
  imposta: number      // imposta sostitutiva, oppure IRPEF + addizionali
  totale: number
  aliquota: number     // totale / ricavi, in %
}

const r2 = (n: number) => Math.round(n * 100) / 100

function irpefLorda(imponibile: number) {
  let resto = imponibile, da = 0, t = 0
  for (const [fino, pct] of SCAGLIONI) {
    const quota = Math.max(0, Math.min(resto, fino - da))
    t += quota * pct / 100
    resto -= quota
    da = fino
    if (resto <= 0) break
  }
  return t
}

// detrazione per redditi di lavoro autonomo (art. 13, c. 5 TUIR)
function detrazioneAutonomi(r: number) {
  if (r <= 5500) return 1265
  if (r <= 28000) return 500 + 765 * (28000 - r) / 22500
  if (r <= 55000) return 500 * (55000 - r) / 27000
  return 0
}

function contributiSu(reddito: number, p: ProfiloFiscale) {
  if (p.cassa === 'altra') return reddito * (p.cassaPct || 0) / 100
  return Math.min(reddito, GS_MASSIMALE) * GS_PCT / 100
}

// ricavi: incassi dell'anno al netto dell'IVA
export function stimaTasse(ricavi: number, p: ProfiloFiscale): Stima {
  const ric = Math.max(0, ricavi)
  let reddito = 0, contributi = 0, imposta = 0
  if (p.regime === 'nessuna') {
    // niente
  } else if (p.regime === 'manuale') {
    imposta = ric * (p.manualePct || 0) / 100
  } else if (p.regime === 'forfettario') {
    reddito = ric * (p.coeff || 0) / 100
    contributi = contributiSu(reddito, p)
    imposta = Math.max(0, reddito - contributi) * (p.aliquota || 0) / 100
  } else {
    reddito = Math.max(0, ric * (1 - (p.costiPct || 0) / 100))
    contributi = contributiSu(reddito, p)
    const imponibile = Math.max(0, reddito - contributi)
    const irpef = Math.max(0, irpefLorda(imponibile) - detrazioneAutonomi(imponibile))
    imposta = irpef + imponibile * ADDIZIONALI_PCT / 100
  }
  const totale = contributi + imposta
  return {
    reddito: r2(reddito), contributi: r2(contributi), imposta: r2(imposta), totale: r2(totale),
    aliquota: ric > 0 ? (totale / ric) * 100 : 0
  }
}

// legge il profilo salvato nel database (jsonb) completando i campi mancanti
export function leggiProfilo(v: any): ProfiloFiscale | null {
  if (!v || typeof v !== 'object' || !['forfettario', 'ordinario', 'manuale', 'nessuna'].includes(v.regime)) return null
  const n = (x: any, d: number) => (x === null || x === undefined || isNaN(Number(x)) ? d : Number(x))
  return {
    regime: v.regime,
    coeff: n(v.coeff, PROFILO_VUOTO.coeff),
    aliquota: n(v.aliquota, PROFILO_VUOTO.aliquota),
    cassa: v.cassa === 'altra' ? 'altra' : 'gs',
    cassaPct: n(v.cassaPct, 0),
    costiPct: n(v.costiPct, 0),
    manualePct: n(v.manualePct, 0),
    ...(Array.isArray(v.periodi)
      ? { periodi: v.periodi.filter((x: any) => x && typeof x === 'object').map((x: any) => ({ dal: x.dal ?? null, al: x.al ?? null })) }
      : {})
  }
}
