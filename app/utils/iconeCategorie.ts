// Famiglie di categorie: colore (tinta) e pittogramma (forma) delle icone.
// Se l'icona è stata scelta a mano (campo icon = "p:<chiave>") vale quella;
// altrimenti la famiglia si ricava dal nome o dalla vecchia emoji.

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
  | 'caffe'        // caffè e colazioni
  | 'calice'       // aperitivi e vino
  | 'pizza'        // pizza e asporto
  | 'gelato'       // gelati e dolci
  | 'chiave'       // affitto e mutuo
  | 'attrezzi'     // riparazioni
  | 'letto'        // camera e hotel
  | 'lavatrice'    // elettrodomestici e pulizie
  | 'lampadina'    // luce
  | 'fiamma'       // gas e riscaldamento
  | 'telefono'     // telefono
  | 'wifi'         // internet
  | 'auto'         // auto e taxi
  | 'bici'         // bici e monopattino
  | 'benzina'      // carburante
  | 'valigia'      // weekend e bagagli
  | 'spiaggia'     // mare
  | 'montagna'     // montagna e trekking
  | 'medicina'     // farmacia
  | 'dente'        // dentista
  | 'occhiali'     // vista
  | 'manubrio'     // palestra
  | 'pallone'      // sport
  | 'forbici'      // parrucchiere
  | 'maglietta'    // vestiti
  | 'computer'     // elettronica
  | 'gioco'        // giochi
  | 'musica'       // musica e concerti
  | 'tv'           // streaming
  | 'foto'         // foto e hobby
  | 'palloncini'   // feste
  | 'bimbo'        // bambini
  | 'gatto'        // gatti
  | 'ombrello'     // assicurazioni
  | 'carta'        // banca e rate
  | 'scontrino'    // multe e pagamenti vari
  | 'grafico'      // investimenti
  | 'stellina'     // desideri ed extra

export type Tinta = 'lime' | 'sage' | 'lilac' | 'sand'

export interface Icona { forma: Forma; tinta: Tinta; fuori: boolean }

const FAMIGLIE: { forma: Forma; tinta: Tinta; parole: string[]; emoji: string[] }[] = [
  // le più specifiche vengono prima; niente emoji, così le categorie già esistenti non cambiano icona
  { forma: 'caffe', tinta: 'lime', parole: ['caff', 'colazion'], emoji: [] },
  { forma: 'calice', tinta: 'lime', parole: ['aperitiv', 'vino', 'vini', 'enotec', 'cocktail'], emoji: [] },
  { forma: 'pizza', tinta: 'lime', parole: ['pizz', 'delivery', 'asporto'], emoji: [] },
  { forma: 'gelato', tinta: 'lime', parole: ['gelat', 'dolci', 'pasticc'], emoji: [] },
  { forma: 'chiave', tinta: 'sand', parole: ['affitt', 'mutuo'], emoji: [] },
  { forma: 'attrezzi', tinta: 'sand', parole: ['riparaz', 'manutenz', 'ferrament', 'idraulic', 'elettricist'], emoji: [] },
  { forma: 'letto', tinta: 'sand', parole: ['hotel', 'albergh', 'alloggi', 'camera'], emoji: [] },
  { forma: 'lavatrice', tinta: 'sand', parole: ['elettrodom', 'lavander', 'lavatric', 'pulizi'], emoji: [] },
  { forma: 'lampadina', tinta: 'lilac', parole: ['luce', 'elettricit'], emoji: [] },
  { forma: 'fiamma', tinta: 'lilac', parole: ['gas', 'riscald', 'metano'], emoji: [] },
  { forma: 'telefono', tinta: 'lilac', parole: ['telefon', 'cellular', 'ricaric'], emoji: [] },
  { forma: 'wifi', tinta: 'lilac', parole: ['internet', 'wifi', 'wi fi', 'fibra'], emoji: [] },
  { forma: 'auto', tinta: 'sage', parole: ['auto ', 'macchina', 'taxi', 'bollo', 'meccanic'], emoji: [] },
  { forma: 'bici', tinta: 'sage', parole: ['bici', 'monopattin'], emoji: [] },
  { forma: 'benzina', tinta: 'sage', parole: ['benzin', 'carbur', 'diesel'], emoji: [] },
  { forma: 'valigia', tinta: 'sage', parole: ['weekend', 'gite', 'gita'], emoji: [] },
  { forma: 'spiaggia', tinta: 'sage', parole: ['mare', 'spiagg'], emoji: [] },
  { forma: 'montagna', tinta: 'sage', parole: ['montagn', 'trekking', 'campegg', 'sci '], emoji: [] },
  { forma: 'medicina', tinta: 'lilac', parole: ['farmac', 'medicin'], emoji: [] },
  { forma: 'dente', tinta: 'lilac', parole: ['dentist', 'denti '], emoji: [] },
  { forma: 'occhiali', tinta: 'lilac', parole: ['occhial', 'ottic', 'oculist'], emoji: [] },
  { forma: 'manubrio', tinta: 'lilac', parole: ['palestr', 'fitness', 'piscin', 'yoga'], emoji: [] },
  { forma: 'pallone', tinta: 'lime', parole: ['sport', 'calcio', 'calcett', 'padel', 'tennis'], emoji: [] },
  { forma: 'forbici', tinta: 'lilac', parole: ['parrucch', 'barbier', 'capell'], emoji: [] },
  { forma: 'maglietta', tinta: 'lilac', parole: ['vestit', 'abbigl'], emoji: [] },
  { forma: 'computer', tinta: 'lilac', parole: ['elettronic', 'tecnolog', 'computer', 'software'], emoji: [] },
  { forma: 'gioco', tinta: 'lime', parole: ['giochi', 'videogioc', 'gaming'], emoji: [] },
  { forma: 'musica', tinta: 'lime', parole: ['music', 'concert'], emoji: [] },
  { forma: 'tv', tinta: 'lime', parole: ['streaming', 'netflix', 'tv ', 'film'], emoji: [] },
  { forma: 'foto', tinta: 'lime', parole: ['foto'], emoji: [] },
  { forma: 'palloncini', tinta: 'lilac', parole: ['feste', 'festa', 'matrimon'], emoji: [] },
  { forma: 'bimbo', tinta: 'sand', parole: ['bambin', 'bimb', 'figli', 'asilo', 'nido', 'neonat', 'pannolin'], emoji: [] },
  { forma: 'gatto', tinta: 'sand', parole: ['gatt'], emoji: [] },
  { forma: 'ombrello', tinta: 'sand', parole: ['assicuraz'], emoji: [] },
  { forma: 'carta', tinta: 'sand', parole: ['banca', 'commission', 'prestit', 'rate ', 'carta '], emoji: [] },
  { forma: 'scontrino', tinta: 'sand', parole: ['multe', 'multa', 'scontrin'], emoji: [] },
  { forma: 'grafico', tinta: 'sage', parole: ['invest', 'azioni', 'etf '], emoji: [] },
  { forma: 'stellina', tinta: 'lime', parole: ['desider', 'extra', 'sfizi'], emoji: [] },
  // famiglie generali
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
  // le più comuni: sono quelle che si vedono prima di aprire tutta la lista
  { chiave: 'cerchio', nome: 'Carrello', tinta: 'lime' },
  { chiave: 'posate', nome: 'Posate', tinta: 'lime' },
  { chiave: 'tetto', nome: 'Casa', tinta: 'sand' },
  { chiave: 'mezzaluna', nome: 'Fulmine', tinta: 'lilac' },
  { chiave: 'pillola', nome: 'Tram', tinta: 'sage' },
  { chiave: 'croce', nome: 'Cuore', tinta: 'lilac' },
  { chiave: 'rombo', nome: 'Borsa', tinta: 'lilac' },
  { chiave: 'fiore', nome: 'Biglietto', tinta: 'lime' },
  { chiave: 'arco', nome: 'Aereo', tinta: 'sage' },
  { chiave: 'regalo', nome: 'Regalo', tinta: 'lilac' },
  { chiave: 'valigetta', nome: 'Valigetta', tinta: 'sand' },
  { chiave: 'rinnovo', nome: 'Rinnovo', tinta: 'lime' },
  { chiave: 'divano', nome: 'Divano', tinta: 'sand' },
  { chiave: 'libro', nome: 'Libro', tinta: 'sage' },
  { chiave: 'barre', nome: 'Monete', tinta: 'sand' },
  { chiave: 'salvadanaio', nome: 'Barattolo', tinta: 'sage' },
  { chiave: 'stella', nome: 'Euro', tinta: 'lime' },
  { chiave: 'anello', nome: 'Puntini', tinta: 'sand' },
  // mangiare e bere
  { chiave: 'caffe', nome: 'Tazzina', tinta: 'lime' },
  { chiave: 'calice', nome: 'Calice', tinta: 'lime' },
  { chiave: 'pizza', nome: 'Pizza', tinta: 'lime' },
  { chiave: 'gelato', nome: 'Gelato', tinta: 'lime' },
  // casa e utenze
  { chiave: 'chiave', nome: 'Chiave', tinta: 'sand' },
  { chiave: 'attrezzi', nome: 'Chiave inglese', tinta: 'sand' },
  { chiave: 'letto', nome: 'Letto', tinta: 'sand' },
  { chiave: 'lavatrice', nome: 'Lavatrice', tinta: 'sand' },
  { chiave: 'foglia', nome: 'Foglia', tinta: 'sage' },
  { chiave: 'lampadina', nome: 'Lampadina', tinta: 'lilac' },
  { chiave: 'fiamma', nome: 'Fiamma', tinta: 'lilac' },
  { chiave: 'telefono', nome: 'Telefono', tinta: 'lilac' },
  { chiave: 'wifi', nome: 'Wi-Fi', tinta: 'lilac' },
  // muoversi e viaggiare
  { chiave: 'auto', nome: 'Auto', tinta: 'sage' },
  { chiave: 'bici', nome: 'Bici', tinta: 'sage' },
  { chiave: 'benzina', nome: 'Benzina', tinta: 'sage' },
  { chiave: 'valigia', nome: 'Trolley', tinta: 'sage' },
  { chiave: 'spiaggia', nome: 'Ombrellone', tinta: 'sage' },
  { chiave: 'montagna', nome: 'Montagna', tinta: 'sage' },
  // salute e persona
  { chiave: 'medicina', nome: 'Medicina', tinta: 'lilac' },
  { chiave: 'dente', nome: 'Dente', tinta: 'lilac' },
  { chiave: 'occhiali', nome: 'Occhiali', tinta: 'lilac' },
  { chiave: 'manubrio', nome: 'Manubrio', tinta: 'lilac' },
  { chiave: 'gocce', nome: 'Goccia', tinta: 'lilac' },
  { chiave: 'forbici', nome: 'Forbici', tinta: 'lilac' },
  { chiave: 'maglietta', nome: 'Maglietta', tinta: 'lilac' },
  // tempo libero
  { chiave: 'pallone', nome: 'Pallone', tinta: 'lime' },
  { chiave: 'gioco', nome: 'Videogiochi', tinta: 'lime' },
  { chiave: 'musica', nome: 'Musica', tinta: 'lime' },
  { chiave: 'tv', nome: 'TV', tinta: 'lime' },
  { chiave: 'foto', nome: 'Fotocamera', tinta: 'lime' },
  { chiave: 'computer', nome: 'Computer', tinta: 'lilac' },
  { chiave: 'palloncini', nome: 'Palloncino', tinta: 'lilac' },
  { chiave: 'sigaretta', nome: 'Sigaretta', tinta: 'sand' },
  // famiglia e animali
  { chiave: 'bimbo', nome: 'Bimbo', tinta: 'sand' },
  { chiave: 'gatto', nome: 'Gatto', tinta: 'sand' },
  { chiave: 'impronta', nome: 'Impronta', tinta: 'sand' },
  // soldi e altro
  { chiave: 'carta', nome: 'Carta', tinta: 'sand' },
  { chiave: 'scontrino', nome: 'Scontrino', tinta: 'sand' },
  { chiave: 'grafico', nome: 'Grafico', tinta: 'sage' },
  { chiave: 'ombrello', nome: 'Ombrello', tinta: 'sand' },
  { chiave: 'stellina', nome: 'Stella', tinta: 'lime' }
]
// quante se ne vedono prima di «Tutte le icone»
export const PITTOGRAMMI_COMUNI = 18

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
