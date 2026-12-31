<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">

    <div v-if="loading || !pronto" class="flex items-center justify-center p-12">
      <div class="font-label text-[11px] uppercase tracking-[0.18em] text-fg-muted">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-3 px-3 pt-4">
      <AppHeader title="Ricorrenti" indietro="/" :count="righeFiltrate.length" />

      <!-- di chi: si parte sempre dalle tue -->
      <div v-if="filtri.length" class="schede" role="group" aria-label="Di chi">
        <button v-for="f in filtri" :key="f.v" type="button" :aria-pressed="filtro === f.v"
          class="scheda inline-flex items-center gap-2" @click="filtro = f.v">
          <SegnoPersona v-if="f.v" :id="f.v" :comune="f.v === 'comune'" :size="20" />{{ f.l }}
        </button>
      </div>

      <!-- suggerimenti: movimenti che sembrano ripetersi ogni mese -->
      <template v-if="suggeriteFiltrate.length || fatta">
        <h2 class="titolo text-[24px] px-1 pt-1">Sembrano ricorrenti</h2>
        <p class="text-[13px] text-fg-muted px-1 -mt-1">
          Li ho trovati guardando gli ultimi mesi. Non creo niente finché non confermi.
        </p>

        <section v-if="fatta" class="card p-5 flex flex-col gap-3">
          <p class="text-[15px]">{{ fatta.titolo }} ora è una ricorrenza: la prossima arriva il {{ formatData(fatta.prossima) }}.</p>
          <template v-if="fatta.categoria">
            <p class="text-[14px] text-fg-muted">
              Segno anche {{ fatta.categoria.name }} tra le spese fisse? Così "Puoi spendere" in Io la tiene da parte.
            </p>
            <div class="flex gap-2">
              <button type="button" class="btn-primary h-10 flex-1" @click="segnaFissa(fatta.categoria)">Sì, è fissa</button>
              <button type="button" class="btn-secondary h-10 flex-1" @click="fatta = null">No</button>
            </div>
          </template>
          <button v-else type="button" class="btn-secondary h-10 self-start px-5" @click="fatta = null">Ok</button>
        </section>

        <section v-for="s in suggeriteFiltrate" :key="s.chiave" class="card p-5 border-2 border-dashed border-fg/20">
          <div class="flex items-center gap-3">
            <IconaCategoria :nome="nomeCat(s.categoria_id)" :emoji="icona(s.categoria_id)" :entrata="s.tipo === 'guadagno'" :size="44" />
            <div class="flex-1 min-w-0">
              <div class="truncate">{{ s.descrizione || nomeCat(s.categoria_id) }}</div>
              <div class="text-fg-muted text-[13px]">
                {{ s.tipo === 'guadagno' ? 'Entrata' : 'Uscita' }} · verso il {{ s.giorno }} · in {{ s.mesi }} mesi di fila
              </div>
            </div>
            <span class="whitespace-nowrap">{{ s.tipo === 'guadagno' ? '+' : '−' }}€{{ f2(s.importo) }}</span>
          </div>
          <p class="mt-3 text-[13px] text-fg-muted">
            {{ chiSuggerita(s) }}<template v-if="s.importoVaria"> · L'importo cambia un po': uso l'ultimo, lo puoi correggere dopo.</template>
          </p>
          <div class="mt-3 flex gap-2">
            <button type="button" class="btn-primary h-10 flex-1" :disabled="occupata === s.chiave" @click="accetta(s)">Rendila ricorrente</button>
            <button type="button" class="btn-secondary h-10" :disabled="occupata === s.chiave" @click="rifiuta(s)">Non lo è</button>
          </div>
        </section>

        <h2 v-if="righeFiltrate.length" class="titolo text-[24px] px-1 pt-3">Già ricorrenti</h2>
      </template>

      <p v-if="righe.length === 0 && !suggerite.length" class="card p-5 text-center text-[14px] text-fg-muted">
        Nessuna ricorrenza. Si crea da Aggiungi, con "Ripeti ogni mese", oppure te la propongo io quando vedo una spesa che torna ogni mese.
      </p>

      <p v-else-if="righeFiltrate.length === 0 && !suggeriteFiltrate.length" class="card p-5 text-center text-[14px] text-fg-muted">
        {{ filtro === mioId ? 'Nessuna ricorrenza pagata da te.' : 'Nessuna ricorrenza qui.' }}
      </p>

      <section v-for="r in righeFiltrate" :key="r.id" class="card p-5" :class="r.attiva ? '' : 'opacity-60'">
        <div class="flex items-center gap-3">
          <IconaCategoria :nome="nomeCat(r.categoria_id)" :emoji="icona(r.categoria_id)" :size="44" />
          <div class="flex-1 min-w-0">
            <div class="truncate">{{ r.descrizione || nomeCat(r.categoria_id) }}</div>
            <div class="text-fg-muted text-[13px]">
              {{ r.tipo === 'guadagno' ? 'Entrata' : 'Uscita' }} · il {{ r.giorno }} del mese
            </div>
            <PillPersona v-if="members.length > 1" class="mt-1.5" :id="r.chi_paga" :comune="r.pagatore_tipo === 'comune'" />
          </div>
          <input :value="bozza[r.id]" type="text" inputmode="decimal" :aria-label="`Importo ${r.descrizione || nomeCat(r.categoria_id)}`"
            class="field w-28 text-right" @input="bozza[r.id] = ($event.target as HTMLInputElement).value"
            @change="salvaImporto(r)" />
        </div>

        <p class="mt-3 text-[13px] text-fg-muted">
          {{ r.attiva ? `Prossima: ${formatData(r.prossima)}` : 'In pausa' }}
        </p>

        <div class="mt-3 flex gap-2">
          <button type="button" class="btn-secondary h-10 flex-1" @click="alterna(r)">{{ r.attiva ? 'Metti in pausa' : 'Riattiva' }}</button>
          <template v-if="daEliminare === r.id">
            <button type="button" class="btn-secondary h-10" @click="daEliminare = null">Annulla</button>
            <button type="button" class="btn-primary h-10" @click="elimina(r)">Conferma</button>
          </template>
          <button v-else type="button" class="btn-secondary h-10" @click="daEliminare = r.id">Elimina</button>
        </div>
      </section>

      <p v-if="errore" class="text-[14px] flex items-center gap-2 px-1 py-1">
        <span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errore }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

import { useRicorrenti } from '~/composables/useRicorrenti'
import { useRicorrenzeProbabili } from '~/composables/useRicorrenzeProbabili'

const supabase = useSupabaseClient() as any
const { household, members, loading, loadHousehold } = useHousehold()
const { prossimaDopoOggi } = useRicorrenti()
const probabili = useRicorrenzeProbabili()

const pronto = ref(false)
const errore = ref('')
const righe = ref<any[]>([])
const categorie = ref<any[]>([])
const bozza = reactive<Record<string, string>>({})
const daEliminare = ref<string | null>(null)
const mioId = ref('')
const suggerite = ref<RicorrenzaProbabile[]>([])
// da soli non c'è niente da filtrare
const filtro = ref('')
const filtri = computed(() => {
  if (members.value.length < 2) return []
  const altri = members.value.filter((m: any) => m.user_id !== mioId.value)
  const comune = household.value?.has_conto_comune || righe.value.some(r => r.pagatore_tipo === 'comune')
  return [
    { v: mioId.value, l: 'Mie' },
    { v: '', l: 'Tutte' },
    ...altri.map((m: any) => ({ v: m.user_id as string, l: (m.display_name || '—') as string })),
    ...(comune ? [{ v: 'comune', l: 'Comune' }] : [])
  ]
})
const righeFiltrate = computed(() => righe.value.filter(r => ricorrenteDi(r, filtro.value)))
const suggeriteFiltrate = computed(() => suggerite.value.filter(s => propostaDi(s, filtro.value, mioId.value)))
const occupata = ref<string | null>(null)
const fatta = ref<null | { titolo: string; prossima: string; categoria: any | null }>(null)

const f2 = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const nomeCat = (id: string) => categorie.value.find(c => c.id === id)?.name || '—'
const icona = (id: string) => categorie.value.find(c => c.id === id)?.icon || '📦'
const formatData = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })

async function carica() {
  if (!household.value) return
  const hid = household.value.id
  let { data: c, error: errC } = await supabase.from('categories').select('id, name, icon, type, fissa').eq('household_id', hid)
  // colonna "fissa" non ancora creata
  if (errC) ({ data: c } = await supabase.from('categories').select('id, name, icon, type').eq('household_id', hid))
  categorie.value = c || []
  const { data, error } = await supabase.from('ricorrenti').select('*').eq('household_id', hid).order('tipo').order('descrizione')
  if (error) { errore.value = error.message; return }
  const nascoste = privateNascoste(household.value)
  righe.value = (data || []).filter((r: any) => vedoRicorrente(r, mioId.value, nascoste))
  for (const r of righe.value) bozza[r.id] = f2(Number(r.importo))
}

async function caricaSuggerite() {
  if (!household.value || !mioId.value) return
  try {
    suggerite.value = await probabili.carica(household.value.id, mioId.value)
  } catch {
    suggerite.value = []
  }
}

onMounted(async () => {
  await loadHousehold()
  const { data: { session } } = await supabase.auth.getSession()
  mioId.value = session?.user?.id || ''
  if (members.value.length > 1) filtro.value = mioId.value
  await Promise.all([carica(), caricaSuggerite()])
  pronto.value = true
})

const nomeMembro = (id: string | null) => members.value.find((m: any) => m.user_id === id)?.display_name || '—'
function chiSuggerita(s: RicorrenzaProbabile) {
  if (s.tipo === 'guadagno') return 'Entrata tua'
  const chi = s.pagatore_tipo === 'comune' ? 'il conto comune' : s.chi === mioId.value ? 'tu' : nomeMembro(s.chi)
  const amb = s.ambito === 'privata' ? 'privata' : 'condivisa'
  if (s.pagatoriDiversi) return `L'avete pagata un po' per uno: la segno come l'ultima volta (${chi}) · ${amb}`
  return `${chi === 'tu' ? 'La paghi tu' : `La paga ${chi}`} · ${amb}`
}

async function accetta(s: RicorrenzaProbabile) {
  if (!household.value) return
  errore.value = ''
  occupata.value = s.chiave
  try {
    const prossima = probabili.primaProssima(s)
    await probabili.conferma(household.value.id, mioId.value, s)
    const cat = categorie.value.find((c: any) => c.id === s.categoria_id)
    fatta.value = {
      titolo: s.descrizione || cat?.name || 'La spesa',
      prossima,
      // si propone solo se la colonna "fissa" esiste e la categoria non lo è già
      categoria: s.tipo === 'spesa' && cat && cat.fissa === false ? cat : null
    }
    suggerite.value = suggerite.value.filter(x => x.chiave !== s.chiave)
    await carica()
  } catch (e: any) {
    errore.value = `Non sono riuscita a crearla: ${e?.message || 'errore sconosciuto'}`
  }
  occupata.value = null
}

async function rifiuta(s: RicorrenzaProbabile) {
  if (!household.value) return
  occupata.value = s.chiave
  await probabili.scarta(household.value.id, s)
  suggerite.value = suggerite.value.filter(x => x.chiave !== s.chiave)
  occupata.value = null
}

async function segnaFissa(cat: any) {
  errore.value = ''
  const { data, error } = await supabase.from('categories').update({ fissa: true }).eq('id', cat.id).select('id')
  if (error || !data?.length) {
    errore.value = error?.message || 'Non sono riuscita a salvare: manca il permesso di modificare le categorie.'
    return
  }
  cat.fissa = true
  fatta.value = null
}

async function salvaImporto(r: any) {
  errore.value = ''
  const importo = leggiImporto(bozza[r.id])
  if (isNaN(importo) || importo <= 0) {
    errore.value = 'Importo non valido'
    bozza[r.id] = f2(Number(r.importo))
    return
  }
  const { error } = await supabase.from('ricorrenti').update({ importo }).eq('id', r.id)
  if (error) { errore.value = error.message; return }
  await carica()
}

async function alterna(r: any) {
  errore.value = ''
  // riattivando si riparte dalla prossima data futura: niente mesi arretrati
  const patch = r.attiva ? { attiva: false } : { attiva: true, prossima: prossimaDopoOggi(r.giorno) }
  const { error } = await supabase.from('ricorrenti').update(patch).eq('id', r.id)
  if (error) { errore.value = error.message; return }
  await carica()
}

async function elimina(r: any) {
  errore.value = ''
  const { error } = await supabase.from('ricorrenti').delete().eq('id', r.id)
  daEliminare.value = null
  if (error) { errore.value = error.message; return }
  await carica()
}
</script>