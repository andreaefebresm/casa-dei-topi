// Ogni persona ha un segno suo (forma + colore), uguale in tutta l'app e per chiunque guardi:
// dipende da chi è entrato prima nella casa, non da chi sta usando l'app né dal nome.
export type SegnoPersona = 'a' | 'b' | 'comune'

export const usePersone = () => {
  const { members } = useHousehold()
  const ordinati = computed(() => [...members.value].sort((x: any, y: any) =>
    String(x.joined_at || '').localeCompare(String(y.joined_at || '')) || String(x.user_id).localeCompare(String(y.user_id))))

  // null = nessuno riconosciuto (es. una persona uscita dalla casa)
  const segno = (id: string | null | undefined, comune = false): SegnoPersona | null => {
    if (comune) return 'comune'
    const i = ordinati.value.findIndex((m: any) => m.user_id === id)
    return i < 0 ? null : i % 2 ? 'b' : 'a'
  }
  const nomePersona = (id: string | null | undefined, comune = false): string =>
    comune ? 'Comune' : members.value.find((m: any) => m.user_id === id)?.display_name || '—'

  return { segno, nomePersona }
}
