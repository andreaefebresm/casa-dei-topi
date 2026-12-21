// Famiglie di categorie: colore (tinta) e pittogramma (forma) delle icone.
// La FORMA dice che cos'è la spesa; il QUADRATO scuro dietro dice "fuori casa".
// Es.: cibo = cerchio, ristorante = cerchio + quadrato.
// Le categorie nel database hanno solo nome ed emoji: la famiglia si ricava da lì.

export type Forma =
  | 'cerchio'      // cibo
  | 'tetto'        // casa
  | 'mezzaluna'    // bollette e utenze
  | 'pillola'      // trasporti
  | 'croce'        // salute
  | 'fiore'        // svago, cultura, abbonamenti
  | 'rombo'        // shopping, vestiti, regali
  | 'arco'         // viaggi
  | 'barre'        // tasse, risparmi, banca
  | 'gocce'        // cura della persona
  | 'impronta'     // animali
  | 'stella'       // entrate
  | 'anello'       // altro
  | 'posate'       // ristoranti e bar
  | 'divano'       // arredo
  | 'rinnovo'      // abbonamenti
  | 'regalo'       // regali
  | 'valigetta'    // lavoro
  | 'libro'        // formazione
  | 'salvadanaio'  // risparmi, fondi
  | 'sigaretta'    // sigarette
  | 'foglia'       // giardino, piante

export type Tinta = 'lime' | 'sage' | 'lilac' | 'sand'

export interface Icona { forma: Forma; tinta: Tinta; fuori: boolean }

const FAMIGLIE: { forma: Forma; tinta: Tinta; parole: string[]; emoji: string[] }[] = [
  { forma: 'salvadanaio', tinta: 'sage', parole: ['risparm', 'fondo', 'fondi', 'salvadan', 'polizz', 'pensione'], emoji: ['🐷'] },
  { forma: 'regalo', tinta: 'lilac', parole: ['regal', 'compleann'], emoji: ['🎁'] },
  { forma: 'rinnovo', tinta: 'lime', parole: ['abbonam', 'streaming', 'netflix', 'spotify'], emoji: [] },
  { forma: 'valigetta', tinta: 'sand', parole: ['lavoro', 'commercialist', 'ufficio', 'coworking', 'partita iva'], emoji: ['💼'] },
  { forma: 'libro', tinta: 'sage', parole: ['formaz', 'corsi', 'corso', 'libr', 'scuol', 'universit', 'studio'], emoji: ['📚', '🎓'] },
  { forma: 'sigaretta', tinta: 'sand', parole: ['sigar', 'tabacc', 'svap'], emoji: ['🚬'] },
  { forma: 'foglia', tinta: 'sage', parole: ['giardin', 'piant', 'orto', 'fiori'], emoji: ['🌱', '🌿', '🪴'] },
  { forma: 'divano', tinta: 'sand', parole: ['arred', 'mobili', 'decoraz', 'casa acquist'], emoji: ['🛋'] },
  { forma: 'barre', tinta: 'sand', parole: ['tass', 'iva', 'irpef', 'inps', 'f24', 'banca', 'commission', 'invest', 'prestit', 'assicuraz'], emoji: ['🏦', '💰', '🧾', '📈'] },
  { forma: 'mezzaluna', tinta: 'lilac', parole: ['bollet', 'utenz', 'luce', 'gas', 'acqua', 'internet', 'telefon', 'wifi', 'energia', 'riscald'], emoji: ['💡', '🔌', '📱', '🔥', '💧', '📶'] },
  { forma: 'tetto', tinta: 'sand', parole: ['affitt', 'mutuo', 'casa', 'condomin', 'arred', 'pulizi', 'manutenz', 'mobili', 'domestic'], emoji: ['🏠', '🏡', '🛋', '🧹', '🔑'] },
  { forma: 'pillola', tinta: 'sage', parole: ['trasport', 'auto', 'benzin', 'carbur', 'treno', 'mezzi', 'metro', 'bus', 'taxi', 'parchegg', 'bici', 'moto', 'pedagg'], emoji: ['🚇', '🚗', '🚌', '🚕', '⛽', '🚲', '🛵', '🚆'] },
  { forma: 'croce', tinta: 'lilac', parole: ['salut', 'farmac', 'medic', 'dentist', 'visit', 'ospedal', 'terapi', 'psico'], emoji: ['💊', '🏥', '🩺', '🦷'] },
  { forma: 'gocce', tinta: 'lilac', parole: ['cura', 'parrucch', 'estetist', 'cosmet', 'igiene', 'barbier', 'palestr', 'sport'], emoji: ['💇', '💅', '🧴', '🏋', '⚽'] },
  { forma: 'fiore', tinta: 'lime', parole: ['svago', 'cinema', 'teatro', 'concert', 'musica', 'giochi', 'hobby', 'cultura', 'uscit', 'diverti'], emoji: ['🎬', '🎭', '🎵', '🎮', '🎨', '🎉'] },
  { forma: 'rombo', tinta: 'lilac', parole: ['shopping', 'vestit', 'abbigl', 'scarpe', 'acquist', 'shopping', 'elettron', 'tecnolog'], emoji: ['👕', '👗', '🛍', '👟', '💻'] },
  { forma: 'arco', tinta: 'sage', parole: ['viagg', 'vacanz', 'hotel', 'volo', 'voli', 'aere'], emoji: ['✈', '🏖', '🧳', '🏨'] },
  { forma: 'impronta', tinta: 'sand', parole: ['animal', 'gatt', 'cane', 'cani', 'veterin'], emoji: ['🐶', '🐱', '🐾'] },
  { forma: 'cerchio', tinta: 'lime', parole: ['spesa', 'aliment', 'supermerc', 'cibo', 'mangiar', 'ristor', 'pranz', 'cena', 'colazion', 'bar', 'caff', 'aperitiv', 'pizz', 'delivery', 'sushi', 'pasti', 'buoni'], emoji: ['🛒', '🍝', '🍕', '☕', '🍽', '🥖', '🍷', '🍔', '🍣', '🥗'] },
  { forma: 'stella', tinta: 'lime', parole: ['stipend', 'fattur', 'entrat', 'guadagn', 'rimbors', 'compens', 'bonus', 'interess', 'vendit'], emoji: ['💶', '💵', '💸', '🤑'] }
]

// "fuori casa": aggiunge il quadrato dietro la forma
const FUORI = ['ristor', 'pranzo fuori', 'cena fuori', 'bar ', 'caff', 'aperitiv', 'pizzer', 'hotel', 'delivery', 'sushi', 'trattor', 'osteri', 'uscit', 'cinema', 'teatro', 'concert', 'palestr']
const FUORI_EMOJI = ['🍝', '🍕', '☕', '🍽', '🍷', '🍔', '🍣', '🏨', '🎬', '🎭']

// una parola chiave vale solo a inizio parola ("iva" non scatta dentro "privata")
const ha = (n: string, p: string) => (' ' + n + ' ').includes(' ' + p)

// pittogrammi che si possono scegliere per una categoria (il campo icon diventa "p:<chiave>")
export const PITTOGRAMMI: { chiave: Forma; nome: string; tinta: Tinta }[] = [
  { chiave: 'cerchio', nome: 'Carrello', tinta: 'lime' },
  { chiave: 'posate', nome: 'Posate', tinta: 'lime' },
  { chiave: 'tetto', nome: 'Casa', tinta: 'sand' },
  { chiave: 'divano', nome: 'Divano', tinta: 'sand' },
  { chiave: 'foglia', nome: 'Foglia', tinta: 'sage' },
  { chiave: 'mezzaluna', nome: 'Fulmine', tinta: 'lilac' },
  { chiave: 'pillola', nome: 'Tram', tinta: 'sage' },
  { chiave: 'arco', nome: 'Aereo', tinta: 'sage' },
  { chiave: 'croce', nome: 'Cuore', tinta: 'lilac' },
  { chiave: 'gocce', nome: 'Goccia', tinta: 'lilac' },
  { chiave: 'fiore', nome: 'Biglietto', tinta: 'lime' },
  { chiave: 'rinnovo', nome: 'Rinnovo', tinta: 'lime' },
  { chiave: 'rombo', nome: 'Borsa', tinta: 'lilac' },
  { chiave: 'regalo', nome: 'Regalo', tinta: 'lilac' },
  { chiave: 'valigetta', nome: 'Valigetta', tinta: 'sand' },
  { chiave: 'libro', nome: 'Libro', tinta: 'sage' },
  { chiave: 'barre', nome: 'Monete', tinta: 'sand' },
  { chiave: 'salvadanaio', nome: 'Barattolo', tinta: 'sage' },
  { chiave: 'sigaretta', nome: 'Sigaretta', tinta: 'sand' },
  { chiave: 'impronta', nome: 'Impronta', tinta: 'sand' },
  { chiave: 'stella', nome: 'Euro', tinta: 'lime' },
  { chiave: 'anello', nome: 'Puntini', tinta: 'sand' }
]

export function iconaCategoria(nome?: string | null, emoji?: string | null, entrata = false): Icona {
  // icona scelta a mano
  if (emoji && emoji.startsWith('p:')) {
    const p = PITTOGRAMMI.find(x => x.chiave === emoji.slice(2))
    if (p) return { forma: p.chiave, tinta: p.tinta, fuori: false }
  }
  const n = (nome || '').toLowerCase().replace(/[^a-zàèéìòù0-9]+/g, ' ').trim()
  const e = emoji || ''
  const trovata = FAMIGLIE.find(f =>
    f.parole.some(p => ha(n, p)) || (e && f.emoji.some(x => e.includes(x))))
  const fuori = FUORI.some(p => ha(n + ' ', p)) || (!!e && !n && FUORI_EMOJI.some(x => e.includes(x)))
    || (!!e && FUORI_EMOJI.some(x => e.includes(x)) && !!trovata && trovata.forma === 'cerchio' && !ha(n, 'spesa'))
  if (trovata) return { forma: trovata.forma, tinta: trovata.tinta, fuori }
  if (entrata) return { forma: 'stella', tinta: 'lime', fuori: false }
  return { forma: 'anello', tinta: 'sand', fuori: false }
}

// il pittogramma che si vede davvero (cibo fuori casa = posate)
export function chiavePittogramma(nome?: string | null, emoji?: string | null, entrata = false): Forma {
  const ic = iconaCategoria(nome, emoji, entrata)
  return ic.forma === 'cerchio' && ic.fuori ? 'posate' : ic.forma
}
