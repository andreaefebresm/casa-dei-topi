// Confronti per trimestre e per anno (Andamento e «Il tuo anno»).
// Funzioni pure: ricevono le spese già lette e non sanno niente di Supabase.

export type Vista = 'io' | 'noi'
export type Periodo = 'trimestre' | 'anno'
// tutti i giorni | fisse | tasse e spese di lavoro. I versamenti in fondi e polizze non sono spese: restano fuori.
export type Gruppo = 'giorno' | 'fisse' | 'lavoro'

export interface Voce {
  id: string
  data: string // YYYY-MM-DD
  mese: number // indice assoluto: anno * 12 + mese
  importo: number
  categoriaId: string
  nome: string
  icona: string
  descrizione: string
  gruppo: Gruppo
  necessaria: boolean
  condivisa: boolean
  mia: number // quanto di questa spesa tocca a me: in Io è l'importo, in Noi solo la mia quota
}

const chiaveMese = (d: string) => {
  const [y = 0, m = 1] = d.slice(0, 10).split('-').map(Number)
  return y * 12 + (m - 1)
}

export function gruppoCategoria(c: any): Gruppo | null {
  const ruolo = ruoloCategoria(c)
  if (ruolo === 'risparmio') return null
  if (ruolo === 'tasse' || ruolo === 'spese_lavoro') return 'lavoro'
  return c?.fissa ? 'fisse' : 'giorno'
}

// Io: la mia parte (le mie private, chiunque le abbia pagate, più la mia quota delle condivise).
// Non «pagato da me»: la coppia si bilancia scegliendo chi paga, e il pagato cambierebbe anche a spese uguali.
// Noi: solo le condivise, per intero.
export function vociDi(spese: any[], vista: Vista, mioId: string, quota: (s: any) => number): Voce[] {
  const righe: Voce[] = []
  for (const s of spese) {
    let importo = Number(s.importo)
    let mia = importo
    if (s.ambito === 'condivisa') {
      mia = importo * quota(s) / 100
      if (vista === 'io') importo = mia
    } else {
      if (vista === 'noi') continue
      const beneficiario = s.spesa_per && s.spesa_per !== 'comune' ? s.spesa_per : s.chi_paga
      if (beneficiario !== mioId) continue
    }
    const gruppo = gruppoCategoria(s.categories)
    if (!gruppo || !importo) continue
    righe.push({
      id: s.id,
      data: s.data.slice(0, 10),
      mese: chiaveMese(s.data),
      importo,
      categoriaId: s.categoria_id ?? 'nessuna',
      nome: s.categories?.name ?? 'Senza categoria',
      icona: s.categories?.icon ?? '',
      descrizione: s.descrizione ?? '',
      gruppo,
      necessaria: categoriaNecessaria(s.categories),
      condivisa: s.ambito === 'condivisa',
      mia
    })
  }
  return righe
}

export const mesiDi = (p: Periodo) => (p === 'trimestre' ? 3 : 12)
// primo mese del periodo che contiene il mese dato
export const inizioPeriodo = (mese: number, p: Periodo) => mese - (mese % mesiDi(p))
export const somma = (voci: Voce[]) => voci.reduce((a, v) => a + v.importo, 0)

export interface Intervallo { da: number; mesi: number; fino?: { mese: number; giorno: number } }

export const nellIntervallo = (voci: Voce[], i: Intervallo) => voci.filter((v) => {
  const k = v.mese - i.da
  if (k < 0 || k >= i.mesi) return false
  if (!i.fino) return true
  return k < i.fino.mese || (k === i.fino.mese && Number(v.data.slice(8, 10)) <= i.fino.giorno)
})

// Il periodo scelto e quello con cui si confronta. Se il periodo è in corso, tutti e due si fermano
// allo stesso punto: altrimenti un trimestre a metà sembrerebbe sempre un calo.
export function intervalli(da: number, mesi: number, distanza: number, oggi: Date): { ora: Intervallo; prima: Intervallo; inCorso: boolean } {
  const oggiMese = oggi.getFullYear() * 12 + oggi.getMonth()
  const inCorso = oggiMese >= da && oggiMese < da + mesi
  const ultimo = new Date(oggi.getFullYear(), oggi.getMonth() + 1, 0).getDate() === oggi.getDate()
  // all'ultimo giorno del mese si conta tutto il mese, anche se quello di confronto è più lungo
  const fino = inCorso ? { mese: oggiMese - da, giorno: ultimo ? 31 : oggi.getDate() } : undefined
  return { ora: { da, mesi, fino }, prima: { da: da - distanza, mesi, fino }, inCorso }
}

// nelle prime due settimane bastano un paio di spese per ribaltare tutto: ancora niente confronto
export const appenaIniziato = (i: Intervallo) => !!i.fino && i.fino.mese === 0 && i.fino.giorno < 15

// si confronta solo se la storia copre tutto il periodo precedente
export function primoMese(voci: Voce[]): number {
  return voci.reduce((a, v) => Math.min(a, v.mese), Infinity)
}

export interface Categoria { id: string; nome: string; icona: string; totale: number; volte: number; media: number; voci: Voce[] }

export function perCategoria(voci: Voce[]): Map<string, Categoria> {
  const m = new Map<string, Categoria>()
  for (const v of voci) {
    let c = m.get(v.categoriaId)
    if (!c) { c = { id: v.categoriaId, nome: v.nome, icona: v.icona, totale: 0, volte: 0, media: 0, voci: [] }; m.set(v.categoriaId, c) }
    c.totale += v.importo
    if (v.importo > 0) c.volte++ // un rimborso abbassa il totale ma non è una volta in più
    c.voci.push(v)
  }
  for (const c of m.values()) c.media = c.volte ? c.totale / c.volte : 0
  return m
}

export const euro0 = (n: number) => `${n < 0 ? '−' : ''}€${Math.round(Math.abs(n)).toLocaleString('it-IT', { useGrouping: 'always' } as any)}`
export interface Riga { id: string; nome: string; icona: string; ora: number; prima: number | null }

// ogni categoria con i suoi due numeri, dalla più grande. prima = null: non c'è un periodo con cui confrontare
export function affianca(ora: Voce[], prima: Voce[] | null): Riga[] {
  const b = perCategoria(ora)
  const a = perCategoria(prima ?? [])
  return [...new Set([...b.keys(), ...a.keys()])]
    .map((id) => {
      const c = (b.get(id) ?? a.get(id))!
      return { id, nome: c.nome, icona: c.icona, ora: b.get(id)?.totale ?? 0, prima: prima ? a.get(id)?.totale ?? 0 : null }
    })
    .filter(r => Math.abs(r.ora) >= 0.5 || Math.abs(r.prima ?? 0) >= 0.5)
    .sort((x, y) => Math.max(y.ora, y.prima ?? 0) - Math.max(x.ora, x.prima ?? 0))
}

export interface Tendenza { categoria: Categoria; valori: number[]; diff: number; sempre: boolean }

// la categoria salita e quella scesa di più tra il primo e l'ultimo trimestre intero dell'anno.
// Solo categorie presenti in almeno tre trimestri (o in tutti, se sono meno): un viaggio solo non è una tendenza.
export function tendenzeAnno(voci: Voce[], anno: number, primo: number, oggi: Date): { su: Tendenza | null; giu: Tendenza | null } {
  const oggiMese = oggi.getFullYear() * 12 + oggi.getMonth()
  const trimestri = [0, 3, 6, 9].map(i => anno * 12 + i).filter(da => da >= primo && da + 3 <= oggiMese)
  if (trimestri.length < 2) return { su: null, giu: null }
  const giorno = voci.filter(v => v.gruppo === 'giorno')
  const per = trimestri.map(da => perCategoria(nellIntervallo(giorno, { da, mesi: 3 })))
  const tutte = perCategoria(nellIntervallo(giorno, { da: anno * 12, mesi: 12 }))
  const lista: Tendenza[] = []
  for (const categoria of tutte.values()) {
    const valori = per.map(m => m.get(categoria.id)?.totale ?? 0)
    if (valori.filter(v => v > 0).length < Math.min(3, trimestri.length)) continue
    const diff = valori[valori.length - 1]! - valori[0]!
    lista.push({
      categoria, valori, diff,
      sempre: valori.length > 2 && valori.every((v, i) => i === 0 || (diff > 0 ? v > valori[i - 1]! : v < valori[i - 1]!))
    })
  }
  lista.sort((a, b) => b.diff - a.diff)
  const su = lista[0]
  const giu = lista[lista.length - 1]
  return { su: su && su.diff >= 10 ? su : null, giu: giu && giu.diff <= -10 ? giu : null }
}

// ---------- nomi ----------
export const MESI_LUNGHI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']
export const mesiCorti = (da: number) => `${MESI_LUNGHI[da % 12]!.slice(0, 3)} – ${MESI_LUNGHI[(da + 2) % 12]!.slice(0, 3)}`
export const annoDi = (da: number) => Math.floor(da / 12)

export const differenza = (ora: number, prima: number): string =>
  Math.abs(ora - prima) < 1 ? 'uguale' : `${euro0(Math.abs(ora - prima))} in ${ora > prima ? 'più' : 'meno'}`

// nome del periodo, con la data di arrivo se è in corso: «lug – set, fino al 22 set»
export function nomePeriodo(i: Intervallo): string {
  const nome = i.mesi === 12 ? String(annoDi(i.da)) : mesiCorti(i.da)
  if (!i.fino) return nome
  const mese = i.da + i.fino.mese
  const ultimo = new Date(annoDi(mese), (mese % 12) + 1, 0).getDate()
  return `${nome}, fino al ${Math.min(i.fino.giorno, ultimo)} ${MESI_LUNGHI[mese % 12]!.slice(0, 3)}`
}
