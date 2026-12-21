// Legge un importo scritto come lo scrive una persona in Italia.
// "1.152,00" → 1152 · "1152,5" → 1152.5 · "1.000" → 1000 · "12.50" → 12.5 · "€ 45" → 45
// Un solo punto seguito da esattamente tre cifre è il separatore delle migliaia.
// Restituisce NaN se il testo non è un numero (o se è negativo e i negativi non sono ammessi).
export function leggiImporto(testo: string | null | undefined, ammettiNegativi = false): number {
  let t = String(testo ?? '').trim().replace(/[\s€]/g, '')
  if (!t) return NaN
  const negativo = t.startsWith('-') || t.startsWith('−')
  t = t.replace(/^[-−]/, '')
  if (!/^[0-9.,]+$/.test(t)) return NaN
  if (t.includes(',')) {
    if ((t.match(/,/g) || []).length > 1) return NaN
    t = t.replace(/\./g, '').replace(',', '.')
  } else {
    const punti = (t.match(/\./g) || []).length
    if (punti > 1 || /^\d{1,3}\.\d{3}$/.test(t)) t = t.replace(/\./g, '')
  }
  const n = parseFloat(t)
  if (isNaN(n)) return NaN
  if (negativo && !ammettiNegativi) return NaN
  return negativo ? -n : n
}

// 1234.5 → "1.234,50"
export const formattaImporto = (n: number) =>
  n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// saldo da mettere in un campo da correggere: al centesimo e senza "-0,00"
export const saldoPerCampo = (n: number) => formattaImporto(Math.round(n * 100) / 100 || 0)
