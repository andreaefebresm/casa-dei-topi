<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">
    <div class="flex flex-col gap-3 px-3 pt-4">
      <AppHeader :title="titolo" indietro="/report" :avatar="false" />

      <div v-if="caricamento" class="p-12 text-center text-[14px] text-fg-muted">Caricamento…</div>
      <p v-else-if="errore" class="card p-5 text-[14px]">Non riesco a leggere le spese. Riprova tra poco.</p>
      <p v-else-if="!tutte.length" class="card p-5 text-[14px] text-fg-muted">Nessuna spesa in questa categoria.</p>

      <template v-else>
        <div class="flex items-center justify-between">
          <button type="button" aria-label="Periodo precedente" class="h-11 w-11 flex items-center justify-center" @click="da -= mesi">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
          </button>
          <span class="font-label text-[15px]">{{ periodo === 'anno' ? annoDi(da) : `${mesiCorti(da)} ${annoDi(da)}` }}</span>
          <button type="button" aria-label="Periodo successivo" class="h-11 w-11 flex items-center justify-center" @click="da += mesi">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
          </button>
        </div>

        <section class="blocco-lime">
          <div class="font-label text-[13px] text-fg-muted">{{ vista === 'noi' ? 'Insieme' : hasPartner ? 'La tua parte' : 'Hai speso' }}</div>
          <div class="cifra text-[52px] mt-4 whitespace-nowrap">{{ euro0(ora?.totale ?? 0) }}</div>
          <p v-if="prima" class="mt-2 text-[15px]">{{ frase }}</p>
          <BarrePeriodo class="mt-4" v-bind="grafico" />
        </section>

        <div v-if="ora?.volte" class="grid grid-cols-2 gap-3">
          <section class="card p-5">
            <div class="font-label text-[13px] text-fg-muted">Quante volte</div>
            <div class="cifra text-[40px] mt-4">{{ ora.volte }}</div>
            <p v-if="prima?.volte" class="mt-2 text-[13px] text-fg-muted">{{ prima.volte === 1 ? 'era 1' : `erano ${prima.volte}` }}</p>
          </section>
          <section class="card p-5">
            <div class="font-label text-[13px] text-fg-muted">Ogni volta</div>
            <div class="cifra text-[40px] mt-4 whitespace-nowrap">{{ euro0(ora.media) }}</div>
            <p v-if="prima?.volte" class="mt-2 text-[13px] text-fg-muted">erano {{ euro0(prima.media) }}</p>
          </section>
        </div>

        <section v-if="grandi.length" class="card p-5">
          <h2 class="font-label text-[13px] text-fg-muted">Le più grandi</h2>
          <div v-for="v in grandi" :key="v.id" class="mt-4 flex items-center gap-3">
            <span class="flex-1 min-w-0">
              <span class="block text-[15px] font-medium truncate">{{ v.descrizione || titolo }}</span>
              <span class="block text-[13px] text-fg-muted">{{ Number(v.data.slice(8, 10)) }} {{ MESI_LUNGHI[v.mese % 12] }}</span>
            </span>
            <span class="text-[15px] whitespace-nowrap">{{ euro0(v.importo) }}</span>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const q = useRoute().query
const id = String(q.id ?? '')
const vista: Vista = q.vista === 'noi' ? 'noi' : 'io'
const periodo: Periodo = q.periodo === 'anno' ? 'anno' : 'trimestre'
const mesi = mesiDi(periodo)
const oggi = new Date()
const oggiMese = oggi.getFullYear() * 12 + oggi.getMonth()
const da = ref(inizioPeriodo(Number(q.da) || oggiMese, periodo))

const { carica, caricamento, errore, hasPartner, voci } = useAndamento()
onMounted(carica)

const tutteVoci = computed(() => voci(vista))
const tutte = computed(() => tutteVoci.value.filter(v => v.categoriaId === id))
const titolo = computed(() => tutte.value[0]?.nome ?? 'Categoria')
// la storia parte dalla prima spesa di qualunque categoria: prima di allora non c'è un confronto
const primo = computed(() => primoMese(tutteVoci.value))

const confronto = computed(() => intervalli(da.value, mesi, mesi, oggi))
const riassumi = (v: Voce[]) => perCategoria(v).get(id)
const ora = computed(() => riassumi(nellIntervallo(tutte.value, confronto.value.ora)))
const prima = computed(() => {
  if (confronto.value.prima.da < primo.value || da.value > oggiMese || appenaIniziato(confronto.value.ora)) return null
  return riassumi(nellIntervallo(tutte.value, confronto.value.prima)) ?? { totale: 0, volte: 0, media: 0 }
})
const frase = computed(() => fraseDiff(
  (ora.value?.totale ?? 0) - (prima.value?.totale ?? 0),
  periodo === 'anno' ? `quelle del ${annoDi(da.value) - 1}` : mesiCorti(confronto.value.prima.da)
) + (confronto.value.inCorso ? ', alla stessa data' : ''))

// dodici mesi: l'anno scelto, oppure quelli che finiscono con il trimestre scelto
const grafico = computed(() => {
  const inizio = da.value + mesi - 12
  const valori = Array.from({ length: 12 }, (_, i) => somma(nellIntervallo(tutte.value, { da: inizio + i, mesi: 1 })))
  const nomi = valori.map((_, i) => MESI_LUNGHI[(inizio + i) % 12]!)
  const max = valori.indexOf(Math.max(...valori))
  return {
    valori, nomi, etichette: nomi.map(n => n[0]!.toUpperCase()),
    evidenza: periodo === 'anno' ? [max] : [9, 10, 11], conNumero: [max], altezza: 104
  }
})
const grandi = computed(() => [...(ora.value?.voci ?? [])].filter(v => v.importo > 0).sort((a, b) => b.importo - a.importo).slice(0, 3))
</script>
