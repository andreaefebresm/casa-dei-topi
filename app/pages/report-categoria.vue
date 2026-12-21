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
          <div class="text-[15px]">{{ vista === 'io' ? 'Hai speso' : `Tu e ${altroNome} avete speso` }}</div>
          <div class="cifra text-[52px] mt-3 whitespace-nowrap">{{ euro0(ora?.totale ?? 0) }}</div>
          <p v-if="prima" class="mt-2 text-[15px]">{{ differenza(ora?.totale ?? 0, prima.totale) }} rispetto a {{ nomePrima }} ({{ euro0(prima.totale) }})</p>
          <ComposizioneQuota v-if="altroNome && ora" class="mt-4 pt-4 border-t border-border" :voci="ora.voci" :vista="vista" :altro-nome="altroNome" />
        </section>

        <section v-if="perche.length" class="card p-5">
          <h2 class="text-[17px] font-medium">Perché è cambiata</h2>
          <p v-for="t in perche" :key="t" class="mt-3 text-[15px]">{{ t }}</p>
        </section>

        <section v-if="grafico.valori.length > 1" class="card p-5">
          <h2 class="text-[17px] font-medium">Mese per mese</h2>
          <BarrePeriodo class="mt-2" v-bind="grafico" />
        </section>

        <section v-if="grandi.length" class="card p-5">
          <h2 class="text-[17px] font-medium">Le spese più grandi</h2>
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

const { carica, caricamento, errore, hasPartner, altroNome: nomeAltro, voci } = useAndamento()
const altroNome = computed(() => (hasPartner.value ? nomeAltro.value : ''))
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
const nomePrima = computed(() => nomePeriodo(confronto.value.prima))
// due frasi intere: quante spese e quanto costa in media ciascuna, tutte e due con il periodo di confronto
const perche = computed(() => {
  const a = prima.value
  const b = ora.value
  if (!a?.volte || !b?.volte) return []
  const verso = (x: number, y: number) => (x > y ? 'più' : 'meno')
  const quando = mesi === 12 ? `Nel ${annoDi(confronto.value.prima.da)}` : `In ${mesiCorti(confronto.value.prima.da)}`
  return [
    a.volte === b.volte
      ? `Lo stesso numero di spese: ${b.volte}.`
      : `${b.volte > a.volte ? 'Più' : 'Meno'} spese: ${b.volte}. ${quando} ${a.volte === 1 ? 'era 1' : `erano ${a.volte}`}.`,
    Math.round(a.media) === Math.round(b.media)
      ? `In media costano uguale: ${euro0(b.media)} l'una.`
      : `In media ognuna costa di ${verso(b.media, a.media)}: ${euro0(b.media)}. ${quando} costava ${euro0(a.media)}.`
  ]
})

// solo i mesi con una storia: niente colonne vuote prima della prima spesa registrata
const grafico = computed(() => {
  const fine = Math.min(da.value + mesi - 1, Math.max(oggiMese, da.value))
  const inizio = Math.max(da.value + mesi - 12, primo.value)
  const chiavi = Array.from({ length: Math.max(0, fine - inizio + 1) }, (_, i) => inizio + i)
  const valori = chiavi.map(k => somma(nellIntervallo(tutte.value, { da: k, mesi: 1 })))
  const nomi = chiavi.map(k => MESI_LUNGHI[k % 12]!)
  const tutti = chiavi.map((_, i) => i)
  return {
    valori, nomi, etichette: nomi.map(n => n.slice(0, 3)),
    evidenza: periodo === 'anno' ? tutti : tutti.filter(i => chiavi[i]! >= da.value),
    conNumero: tutti, altezza: 104
  }
})
const grandi = computed(() => [...(ora.value?.voci ?? [])].filter(v => v.importo > 0).sort((a, b) => b.importo - a.importo).slice(0, 3))
</script>
