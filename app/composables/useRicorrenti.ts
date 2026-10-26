export const useRicorrenti = () => {
  const supabase = useSupabaseClient() as any
  const pad = (n: number) => String(n).padStart(2, '0')
  // mese 1-12
  const ultimoGiorno = (anno: number, mese: number) => new Date(anno, mese, 0).getDate()

  // crea le occorrenze scadute; ritorna quante ne ha create
  const genera = async (householdId: string): Promise<number> => {
    try {
      const { data, error } = await supabase.rpc('genera_ricorrenti', { p_household: householdId })
      if (error) return 0
      return Number(data) || 0
    } catch {
      return 0
    }
  }

  // stessa ricorrenza il mese dopo (giorno accorciato se il mese è più corto)
  const dopo = (dataStr: string, giorno: number): string => {
    const y = Number(dataStr.slice(0, 4))
    const m = Number(dataStr.slice(5, 7))
    const ny = m === 12 ? y + 1 : y
    const nm = m === 12 ? 1 : m + 1
    return `${ny}-${pad(nm)}-${pad(Math.min(giorno, ultimoGiorno(ny, nm)))}`
  }

  // prossima data futura (dopo oggi) per un certo giorno del mese
  const prossimaDopoOggi = (giorno: number): string => {
    const oggi = new Date().toLocaleDateString('sv-SE')
    const y = Number(oggi.slice(0, 4))
    const m = Number(oggi.slice(5, 7))
    const questoMese = `${y}-${pad(m)}-${pad(Math.min(giorno, ultimoGiorno(y, m)))}`
    return questoMese > oggi ? questoMese : dopo(questoMese, giorno)
  }

  return { genera, dopo, prossimaDopoOggi }
}