// Riconosce, tra i movimenti registrati, quelli che sembrano ripetersi ogni mese.
// Non scrive niente: restituisce suggerimenti che la persona conferma o scarta.

export interface MovimentoStorico {
  tipo: 'spesa' | 'guadagno'
  data: string // YYYY-MM-DD
  importo: number
  descrizione: string | null
  categoria_id: string | null
  chi: string | null // chi_paga o chi_guadagna
  pagatore_tipo?: string | null
  ambito?: string | null
  spesa_per?: string | null
  iva?: number | null
  ricorrente_id?: string | null
}

export interface RicorrenzaNota {
  tipo: string
  descrizione: string | null
  categoria_id: string | null
  importo: number
}

export interface RicorrenzaProbabile {
  chiave: string
  tipo: 'spesa' | 'guadagno'
  descrizione: string | null
  categoria_id: string | null
  importo: number // l'ultimo registrato
  importoVaria: boolean
  giorno: number
  mesi: number
  ultimaData: string
  pagatore_tipo: string | null
  chi: string | null
  pagatoriDiversi: boolean
  ambito: string | null
  spesa_per: string | null
  iva: number
}

// soglie: prima ipotesi, da rivedere sui dati veri
export const SOGLIE = {
  mesiMinimi: 3, // mesi diversi in cui compare
  mesiIndietro: 6, // quanto storico guardare, oltre al mese corrente
  buchiAmmessi: 1, // mesi saltati ammessi nella serie (es. inserita in ritardo)
  giorniTolleranza: 5,
  importoTolleranza: 0.25 // le bollette variano: si conferma comunque a mano
}

const MESI = new Set([
  'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto',
  'settembre', 'ottobre', 'novembre', 'dicembre',
  'gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'sett', 'ott', 'nov', 'dic'
])

// "Affitto Dic 2026" → "affitto"; "Netflix (gennaio)" → "netflix"
export function normalizzaDescrizione(d: string | null | undefined): string {
  return String(d ?? '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .split(/\s+/)
    .filter(t => t && !/^\d+$/.test(t) && !MESI.has(t))
    .join(' ')
}

const chiaveMese = (d: string) => Number(d.slice(0, 4)) * 12 + Number(d.slice(5, 7)) - 1
const giornoDi = (d: string) => Number(d.slice(8, 10))
const mediana = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2
}
// distanza tra due giorni del mese, contando che il 30 e il 2 sono vicini
const distanzaGiorni = (a: number, b: number) => {
  const d = Math.abs(a - b)
  return Math.min(d, 30 - d)
}

export function chiaveMovimento(m: { tipo: string; descrizione: string | null; categoria_id: string | null; importo: number }): string {
  const n = normalizzaDescrizione(m.descrizione)
  return n ? `${m.tipo}|d|${n}` : `${m.tipo}|c|${m.categoria_id ?? '-'}|${Math.round(Number(m.importo))}`
}

function giaRicorrente(c: { tipo: string; descrizione: string | null; categoria_id: string | null; importo: number }, note: RicorrenzaNota[]) {
  const n = normalizzaDescrizione(c.descrizione)
  return note.some(r => {
    if (r.tipo !== c.tipo) return false
    const nr = normalizzaDescrizione(r.descrizione)
    if (n && nr) return n === nr
    // se una delle due non ha descrizione: stessa categoria e importo simile
    return r.categoria_id === c.categoria_id &&
      Math.abs(Number(r.importo) - c.importo) <= SOGLIE.importoTolleranza * Math.max(c.importo, 1)
  })
}

export function trovaRicorrenzeProbabili(
  movimenti: MovimentoStorico[],
  note: RicorrenzaNota[],
  scartate: Set<string>,
  oggi: string = new Date().toLocaleDateString('sv-SE')
): RicorrenzaProbabile[] {
  const cur = chiaveMese(oggi)
  const gruppi = new Map<string, MovimentoStorico[]>()
  for (const m of movimenti) {
    if (!(Number(m.importo) > 0) || m.data > oggi) continue
    if (chiaveMese(m.data) < cur - SOGLIE.mesiIndietro) continue
    const k = chiaveMovimento(m)
    if (!gruppi.has(k)) gruppi.set(k, [])
    gruppi.get(k)!.push(m)
  }

  const out: RicorrenzaProbabile[] = []
  for (const [chiave, lista] of gruppi) {
    if (scartate.has(chiave)) continue
    // già generate da una ricorrenza: niente da suggerire
    if (lista.some(m => m.ricorrente_id)) continue

    // al massimo una volta al mese (la spesa al supermercato non è una ricorrenza)
    const perMese = new Map<number, MovimentoStorico>()
    let doppia = false
    for (const m of lista) {
      const k = chiaveMese(m.data)
      if (perMese.has(k)) { doppia = true; break }
      perMese.set(k, m)
    }
    if (doppia) continue

    // serie di mesi che finisce con l'ultimo, con al massimo un mese saltato
    const mesi = [...perMese.keys()].sort((a, b) => b - a)
    const ultimo = mesi[0]!
    if (ultimo < cur - 1) continue // non compare da più di un mese: forse non c'è più
    const serie = [ultimo]
    let buchi = 0
    for (let i = 1; i < mesi.length; i++) {
      const salto = serie[serie.length - 1]! - mesi[i]! - 1
      if (buchi + salto > SOGLIE.buchiAmmessi) break
      buchi += salto
      serie.push(mesi[i]!)
    }
    if (serie.length < SOGLIE.mesiMinimi) continue

    const voci = serie.map(k => perMese.get(k)!).sort((a, b) => a.data.localeCompare(b.data))
    const recente = voci[voci.length - 1]!

    // stesso giorno del mese, più o meno
    const giorni = voci.map(v => giornoDi(v.data))
    const minG = Math.min(...giorni), maxG = Math.max(...giorni)
    const giorno = maxG - minG <= 2 * SOGLIE.giorniTolleranza ? Math.round(mediana(giorni)) : giornoDi(recente.data)
    if (giorni.some(g => distanzaGiorni(g, giorno) > SOGLIE.giorniTolleranza)) continue

    // stesso importo, più o meno
    const importi = voci.map(v => Number(v.importo))
    const med = mediana(importi)
    if (importi.some(x => Math.abs(x - med) > SOGLIE.importoTolleranza * med)) continue

    const candidato = {
      tipo: recente.tipo, descrizione: recente.descrizione, categoria_id: recente.categoria_id, importo: Number(recente.importo)
    }
    if (giaRicorrente(candidato, note)) continue

    const pagatori = new Set(voci.map(v => `${v.pagatore_tipo ?? ''}|${v.chi ?? ''}`))
    out.push({
      chiave,
      ...candidato,
      importoVaria: Math.max(...importi) - Math.min(...importi) > 0.01,
      giorno,
      mesi: voci.length,
      ultimaData: recente.data,
      pagatore_tipo: recente.pagatore_tipo ?? null,
      chi: recente.chi,
      pagatoriDiversi: pagatori.size > 1,
      ambito: recente.ambito ?? null,
      spesa_per: recente.spesa_per ?? null,
      iva: Number(recente.iva) || 0
    })
  }
  return out.sort((a, b) => b.importo - a.importo)
}

// impronta della chiave: si salva questa, non il testo delle descrizioni
export async function improntaChiave(chiave: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(chiave))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32)
}
