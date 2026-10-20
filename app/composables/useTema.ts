export type TemaPref = 'system' | 'light' | 'dark'

function applica(pref: TemaPref) {
  const scuro = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = scuro ? 'dark' : 'light'
}

export function useTema() {
  const pref = useState<TemaPref>('tema-pref', () => 'system')

  function imposta(p: TemaPref) {
    pref.value = p
    try { localStorage.setItem('tema', p) } catch {}
    applica(p)
  }

  function init() {
    let salvato: string | null = null
    try { salvato = localStorage.getItem('tema') } catch {}
    pref.value = salvato === 'light' || salvato === 'dark' ? salvato : 'system'
    applica(pref.value)
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (pref.value === 'system') applica('system')
    })
  }

  return { pref, imposta, init }
}
