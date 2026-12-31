// Filtro di Ricorrenti. '' = tutte, 'comune' = pagate dal conto comune, altrimenti l'id di una persona.
// "Mie" sono quelle che paghi (o incassi) tu: le stesse che "Puoi spendere" toglie dal tuo conto.
const COMUNE = 'comune'

export const ricorrenteDi = (r: any, filtro: string): boolean =>
  !filtro || (filtro === COMUNE ? r.pagatore_tipo === COMUNE : r.pagatore_tipo !== COMUNE && r.chi_paga === filtro)

// una proposta da confermare riguarda anche te se la paga il conto comune o se la pagate un po' per uno
export const propostaDi = (s: any, filtro: string, mioId: string): boolean =>
  !filtro || (filtro === COMUNE ? s.pagatore_tipo === COMUNE
    : s.chi === filtro || !!s.pagatoriDiversi || (filtro === mioId && s.pagatore_tipo === COMUNE))
