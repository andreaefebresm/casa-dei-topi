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

export type Tinta = 'lime' | 'sage' | 'lilac' | 'sand'

export interface Icona { forma: Forma; tinta: Tinta; fuori: boolean }

const FAMIGLIE: { forma: Forma; tinta: Tinta; parole: string[]; emoji: string[] }[] = [
  { forma: 'barre', tinta: 'sand', parole: ['tass', 'iva', 'irpef', 'inps', 'f24', 'risparm', 'banca', 'commission', 'invest', 'prestit', 'assicuraz'], emoji: ['🏦', '💰', '🧾', '📈', '🐷'] },
  { forma: 'mezzaluna', tinta: 'lilac', parole: ['bollet', 'utenz', 'luce', 'gas', 'acqua', 'internet', 'telefon', 'wifi', 'energia', 'riscald'], emoji: ['💡', '🔌', '📱', '🔥', '💧', '📶'] },
  { forma: 'tetto', tinta: 'sand', parole: ['affitt', 'mutuo', 'casa', 'condomin', 'arred', 'pulizi', 'manutenz', 'mobili', 'domestic'], emoji: ['🏠', '🏡', '🛋', '🧹', '🔑'] },
  { forma: 'pillola', tinta: 'sage', parole: ['trasport', 'auto', 'benzin', 'carbur', 'treno', 'mezzi', 'metro', 'bus', 'taxi', 'parchegg', 'bici', 'moto', 'pedagg'], emoji: ['🚇', '🚗', '🚌', '🚕', '⛽', '🚲', '🛵', '🚆'] },
  { forma: 'croce', tinta: 'lilac', parole: ['salut', 'farmac', 'medic', 'dentist', 'visit', 'ospedal', 'terapi', 'psico'], emoji: ['💊', '🏥', '🩺', '🦷'] },
  { forma: 'gocce', tinta: 'lilac', parole: ['cura', 'parrucch', 'estetist', 'cosmet', 'igiene', 'barbier', 'palestr', 'sport'], emoji: ['💇', '💅', '🧴', '🏋', '⚽'] },
  { forma: 'fiore', tinta: 'lime', parole: ['svago', 'cinema', 'teatro', 'concert', 'libr', 'musica', 'abbonam', 'streaming', 'giochi', 'hobby', 'cultura', 'uscit', 'diverti'], emoji: ['🎬', '🎭', '🎵', '📚', '🎮', '🎨', '🎉'] },
  { forma: 'rombo', tinta: 'lilac', parole: ['shopping', 'vestit', 'abbigl', 'scarpe', 'regal', 'acquist', 'elettron', 'tecnolog'], emoji: ['👕', '👗', '🛍', '🎁', '👟', '💻'] },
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

export function iconaCategoria(nome?: string | null, emoji?: string | null, entrata = false): Icona {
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
