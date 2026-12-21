// Ruolo di una categoria nei calcoli: non dipende dal nome, così si può rinominare.
// Finché la colonna `ruolo` non c'è (migrazione non ancora eseguita) si riconosce dal nome, come prima.

export type Ruolo = 'tasse' | 'spese_lavoro' | 'risparmio' | 'entrata_lavoro'

export const RUOLI: Record<Ruolo, { nome: string; spiega: string }> = {
  tasse: { nome: 'Tasse', spiega: 'Il fondo tasse sottrae quello che paghi qui. Mettici solo le tasse della partita IVA (F24, IVA, INPS).' },
  spese_lavoro: { nome: 'Spese di lavoro', spiega: 'Nel regime ordinario l\'app le usa per stimare le spese deducibili.' },
  risparmio: { nome: 'Risparmio', spiega: 'Versamenti in fondi o polizze: contano come risparmio, non come spesa.' },
  entrata_lavoro: { nome: 'Entrate da lavoro', spiega: 'Solo queste entrate contano per le tasse. Rimborsi e regali no.' }
}

export function ruoloCategoria(c: any): Ruolo | null {
  if (!c) return null
  if (c.ruolo) return c.ruolo as Ruolo
  if ('ruolo' in c) return null // colonna presente ma vuota: niente indovinelli
  const n = String(c.name || '').trim().toLowerCase()
  if (c.type === 'guadagno') return null
  if (n === 'tasse') return 'tasse'
  if (/^risparmi/.test(n)) return 'risparmio'
  return null
}

export function idsConRuolo(cats: any[], ruolo: Ruolo): Set<string> {
  return new Set((cats || []).filter(c => ruoloCategoria(c) === ruolo).map(c => c.id as string))
}

// le entrate che contano per le tasse: se nessuna categoria d'entrata ha il ruolo "lavoro", tutte (come prima);
// altrimenti quelle da lavoro e quelle senza categoria (meglio una stima prudente)
export function entrateDaLavoro<T extends { categoria_id?: string | null }>(entrate: T[], cats: any[]): T[] {
  const lavoro = idsConRuolo(cats.filter(c => c.type === 'guadagno'), 'entrata_lavoro')
  if (!lavoro.size) return entrate
  return entrate.filter(g => !g.categoria_id || lavoro.has(g.categoria_id))
}

// Necessaria: non si può evitare (casa, bollette, spesa, salute). A scelta: si può decidere di spendere meno.
// Non è la stessa cosa di «fissa»: un abbonamento è fisso ma si può disdire, la spesa varia ma non si può saltare.
// Finché nessuno sceglie in Categorie si propone in base al nome.
const NECESSARIE = /(^|[^a-zà-ù])(casa|affitt|mutuo|condomin|bollett|utenz|luce|gas|acqua|internet|spesa|cibo|aliment|supermerc|salut|farmac|medic|dentist|trasport|benzin|assicuraz|bambin|figli|asilo|scuol|animal|veterin|tass)/
export function categoriaNecessaria(c: any): boolean {
  if (typeof c?.necessaria === 'boolean') return c.necessaria
  const ruolo = ruoloCategoria(c)
  if (ruolo === 'tasse' || ruolo === 'spese_lavoro') return true
  return NECESSARIE.test(String(c?.name ?? '').toLowerCase())
}
