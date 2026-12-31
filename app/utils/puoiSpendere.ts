// Quanto si può spendere con i soldi che ci sono già.
// Regola: soldi presenti − quello che va pagato o messo da parte prima della prossima entrata sicura.
// Un'entrata attesa non si somma mai: serve solo a decidere fino a che giorno devono bastare i soldi.
// Solo calcoli, niente database: le date sono stringhe "YYYY-MM-DD".

export interface RigaSpesa { data: string; importo: number; categoria_id: string | null; ricorrente_id?: string | null }
export interface RigaRicorrente {
  id: string; importo: number; categoria_id: string | null; descrizione: string | null; giorno: number; prossima: string
}
export interface VoceDaPagare { id: string; categoria: string | null; nome: string; restante: number; data: string | null } // data null = stima

// le bollette variano: un movimento entro il 25% è quello della ricorrente
const TOLLERANZA = 0.25
// con un'entrata in ritardo non si sa quando arriva: si guarda una settimana avanti
const GIORNI_RITARDO = 7

const pad = (n: number) => String(n).padStart(2, '0')
const mese = (d: string) => Number(d.slice(0, 4)) * 12 + Number(d.slice(5, 7)) - 1
const giorno = (d: string) => Number(d.slice(8, 10))
const ultimoGiorno = (k: number) => new Date(Math.floor(k / 12), (k % 12) + 1, 0).getDate()
const componi = (k: number, g: number) => `${Math.floor(k / 12)}-${pad((k % 12) + 1)}-${pad(Math.min(g, ultimoGiorno(k)))}`

export const primoDelMese = (d: string, spostamento = 0) => componi(mese(d) + spostamento, 1)

export const distanzaMesi = (da: string, a: string) => mese(a) - mese(da)

export function piuGiorni(d: string, n: number) {
  const x = new Date(`${d}T12:00:00`)
  x.setDate(x.getDate() + n)
  return x.toLocaleDateString('sv-SE')
}

export interface Orizzonte {
  fine: string                       // ultimo giorno coperto, compreso
  motivo: 'entrata' | 'ritardo' | 'mese'
  entrata: RigaRicorrente | null     // l'entrata sicura che arriva dopo `fine`
}

// Fino a quando devono bastare i soldi. L'entrata "sicura" è la ricorrente più grande, ma solo se da sola
// copre un mese di spese fisse: un piccolo rimborso mensile non può accorciare il periodo.
export function trovaOrizzonte(oggi: string, entrate: RigaRicorrente[], fisseMese: number, inRitardo: boolean): Orizzonte {
  const sicura = entrate
    .filter(e => e.prossima > oggi && e.importo > 0 && e.importo >= fisseMese)
    .sort((a, b) => b.importo - a.importo)[0] ?? null
  const unMese = componi(mese(oggi) + 1, giorno(oggi))
  if (inRitardo) return { fine: piuGiorni(oggi, GIORNI_RITARDO), motivo: 'ritardo', entrata: null }
  if (sicura) {
    const fine = piuGiorni(sicura.prossima, -1)
    if (fine <= unMese) return { fine, motivo: 'entrata', entrata: sicura }
  }
  return { fine: unMese, motivo: 'mese', entrata: null }
}

// toglie dalle righe quella che corrisponde alla ricorrente: resta solo la parte senza una data nota
function senzaRicorrente(righe: RigaSpesa[], r: RigaRicorrente): RigaSpesa[] {
  let i = righe.findIndex(s => s.ricorrente_id === r.id)
  if (i < 0) {
    let scarto = TOLLERANZA * r.importo
    righe.forEach((s, j) => {
      const d = Math.abs(s.importo - r.importo)
      if (d <= scarto) { scarto = d; i = j }
    })
  }
  return i < 0 ? righe : righe.filter((_, j) => j !== i)
}

const somma = (righe: { importo: number }[]) => righe.reduce((a, r) => a + r.importo, 0)

// quanto costano in un mese le spese fisse e le ricorrenti (per capire se un'entrata le copre)
export function fisseAlMese(p: { oggi: string; fisse: { id: string }[]; ricorrenti: RigaRicorrente[]; spese: RigaSpesa[]; mesi: number }) {
  const cur = mese(p.oggi)
  let tot = somma(p.ricorrenti)
  for (const f of p.fisse) {
    const ric = p.ricorrenti.filter(r => r.categoria_id === f.id)
    for (let k = cur - p.mesi; k < cur; k++) {
      let righe = p.spese.filter(s => s.categoria_id === f.id && mese(s.data) === k)
      for (const r of ric) righe = senzaRicorrente(righe, r)
      tot += somma(righe) / p.mesi
    }
  }
  return tot
}

// Spese che cadono dopo oggi ed entro `fine`:
// - le ricorrenti, di qualsiasi categoria, con importo e data esatti;
// - i movimenti già registrati con una data futura: il saldo li toglie solo dal loro giorno;
// - per le categorie fisse, il resto della media degli ultimi mesi, nei giorni in cui di solito si paga.
export function daPagare(p: {
  oggi: string
  fine: string
  fisse: { id: string; name: string }[]
  ricorrenti: RigaRicorrente[]
  spese: RigaSpesa[]   // pagate da me nelle categorie fisse, dai mesi di storico in poi (anche con data futura)
  future?: VoceDaPagare[] // già registrate con data futura, dai conti che contano
  mesi: number         // mesi completi di storico (0-3)
  nomeCategoria: (id: string | null) => string
}): VoceDaPagare[] {
  const cur = mese(p.oggi)
  const ultimo = mese(p.fine)
  const voci: VoceDaPagare[] = (p.future ?? []).filter(v => v.data !== null && v.data > p.oggi && v.data <= p.fine)

  for (const r of p.ricorrenti) {
    for (let d = r.prossima; d <= p.fine; d = componi(mese(d) + 1, r.giorno)) {
      if (d > p.oggi) voci.push({
        id: `${r.id}|${d}`, categoria: r.categoria_id, nome: r.descrizione || p.nomeCategoria(r.categoria_id), restante: r.importo, data: d
      })
    }
  }

  for (const f of p.fisse) {
    const ric = p.ricorrenti.filter(r => r.categoria_id === f.id)
    const delMese = (k: number) => p.spese.filter(s => s.categoria_id === f.id && mese(s.data) === k)
    const storico: RigaSpesa[] = []
    for (let k = cur - p.mesi; k < cur; k++) {
      let righe = delMese(k)
      for (const r of ric) righe = senzaRicorrente(righe, r)
      storico.push(...righe)
    }
    let restante = 0
    for (let k = cur; k <= ultimo; k++) {
      // di solito, entro questo giorno del mese, quanto è già uscito?
      const entro = k < ultimo || giorno(p.fine) === ultimoGiorno(k) ? 31 : giorno(p.fine)
      const atteso = p.mesi > 0 ? somma(storico.filter(s => giorno(s.data) <= entro)) / p.mesi : 0
      // quelle dopo `fine` non sono tra le voci: non coprono niente
      let pagate = delMese(k).filter(s => s.data <= p.fine)
      // la ricorrente di questo mese è già stata registrata: non vale come pagamento del resto
      for (const r of ric) if (mese(r.prossima) > k) pagate = senzaRicorrente(pagate, r)
      restante += Math.max(0, atteso - somma(pagate))
    }
    if (restante > 0.005) voci.push({ id: f.id, categoria: f.id, nome: f.name, restante, data: null })
  }
  return voci.sort((a, b) => (a.data ?? '9').localeCompare(b.data ?? '9'))
}

// Tasse e risparmio ancora da spostare, tenuti separati.
// I soldi spostati (o ripresi) per le tasse non contano come risparmio.
export function daMettereDaParte(p: {
  target: number          // obiettivo di risparmio del mese
  spostati: number        // verso il risparmio questo mese, al netto dei prelievi
  versatoFondi: number    // versati in fondi e polizze questo mese
  fondiRestanti: number   // versamenti in fondi e polizze ancora da fare
  versoRisparmio?: number // spostamenti verso il risparmio già registrati con data futura
  saldoRisparmio: number
  fondoAdesso: number     // tasse da tenere da parte oggi
  fondoInizioMese: number // le stesse a inizio mese
}) {
  const adesso = Math.max(0, p.fondoAdesso)
  const inizio = Math.max(0, p.fondoInizioMese)
  // tasse nate questo mese (negative se le hai pagate) + quelle che il conto risparmio già non copriva
  const scoperte = Math.max(0, inizio - Math.max(0, p.saldoRisparmio - p.spostati))
  const perTasse = adesso - inizio + scoperte
  const tasse = Math.max(0, perTasse - Math.max(0, p.spostati))
  const totale = Math.max(0, p.target + perTasse - p.spostati - p.versatoFondi)
  const risparmio = Math.max(p.target > 0 ? Math.max(0, totale - tasse) : 0, p.fondiRestanti + Math.max(0, (p.versoRisparmio ?? 0) - tasse))
  return { tasse, risparmio }
}
