// Chi vede cosa quando le spese private sono "Nascoste".
// La protezione vera sono le regole di lettura del database (RLS): qui si ripete la stessa regola,
// così ogni pagina mostra le stesse voci. Finché l'impostazione non è caricata si nasconde.
export const privateNascoste = (household: any): boolean => household?.visibilita_spese_private !== 'visibile'

// una spesa privata resta visibile a chi l'ha registrata, a chi l'ha pagata e alla persona per cui è stata
// pagata: conta nell'equilibrio, che deve tornare uguale per tutti e due
export const vedoSpesa = (s: any, mioId: string, nascoste: boolean): boolean =>
  !nascoste || s.ambito === 'condivisa' || !!s.rivelata ||
  (!!mioId && [s.created_by, s.chi_paga, s.spesa_per].includes(mioId))

export const vedoEntrata = (g: any, mioId: string, nascoste: boolean): boolean =>
  !nascoste || (!!mioId && g.chi_guadagna === mioId)

// nelle ricorrenti chi_paga è anche la persona che riceve l'entrata
export const vedoRicorrente = (r: any, mioId: string, nascoste: boolean): boolean =>
  r.tipo === 'guadagno'
    ? !nascoste || (!!mioId && [r.created_by, r.chi_paga].includes(mioId))
    : vedoSpesa(r, mioId, nascoste)
