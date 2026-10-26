<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">

    <div v-if="loading || !pronto" class="flex items-center justify-center p-12">
      <div class="font-label text-[11px] uppercase tracking-[0.18em] text-fg-muted">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-3 px-3 pt-4">
      <AppHeader title="Ricorrenti" indietro="/impostazioni" />

      <p class="px-1 text-[14px] text-fg-muted">
        Spese ed entrate che si ripetono ogni mese: vengono create da sole alla data prevista.
        Per aggiungerne una usa "Ripeti ogni mese" in Aggiungi.
      </p>

      <p v-if="righe.length === 0" class="card p-5 text-center text-[14px] text-fg-muted">Nessuna ricorrenza</p>

      <section v-for="r in righe" :key="r.id" class="card p-5" :class="r.attiva ? '' : 'opacity-60'">
        <div class="flex items-center gap-3">
          <div class="h-11 w-11 rounded-full bg-surface-muted flex items-center justify-center text-lg shrink-0">{{ icona(r.categoria_id) }}</div>
          <div class="flex-1 min-w-0">
            <div class="truncate">{{ r.descrizione || nomeCat(r.categoria_id) }}</div>
            <div class="text-fg-muted text-[13px] truncate">
              {{ r.tipo === 'guadagno' ? 'Entrata' : 'Uscita' }} · il {{ r.giorno }} di ogni mese · {{ chi(r) }}
            </div>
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

const supabase = useSupabaseClient() as any
const { household, members, loading, loadHousehold } = useHousehold()
const { prossimaDopoOggi } = useRicorrenti()

const pronto = ref(false)
const errore = ref('')
const righe = ref<any[]>([])
const categorie = ref<any[]>([])
const bozza = reactive<Record<string, string>>({})
const daEliminare = ref<string | null>(null)

const f2 = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const nomeCat = (id: string) => categorie.value.find(c => c.id === id)?.name || '—'
const icona = (id: string) => categorie.value.find(c => c.id === id)?.icon || '📦'
const chi = (r: any) => r.pagatore_tipo === 'comune'
  ? 'Conto comune'
  : (members.value.find((m: any) => m.user_id === r.chi_paga)?.display_name || '—')
const formatData = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })

async function carica() {
  if (!household.value) return
  const hid = household.value.id
  const { data: c } = await supabase.from('categories').select('id, name, icon').eq('household_id', hid)
  categorie.value = c || []
  const { data, error } = await supabase.from('ricorrenti').select('*').eq('household_id', hid).order('tipo').order('descrizione')
  if (error) { errore.value = error.message; return }
  righe.value = data || []
  for (const r of righe.value) bozza[r.id] = f2(Number(r.importo))
}

onMounted(async () => {
  await loadHousehold()
  await carica()
  pronto.value = true
})

async function salvaImporto(r: any) {
  errore.value = ''
  const importo = parseFloat((bozza[r.id] ?? '').replace(/\./g, '').replace(',', '.').replace(/[^0-9.]/g, ''))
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