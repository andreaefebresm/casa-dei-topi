<template>
  <p v-if="!voci.length" class="card p-5 text-[14px] text-fg-muted">Nessuna spesa registrata.</p>
  <template v-else>
    <!-- il riassunto da sfogliare: a dicembre e dopo -->
    <NuxtLink v-if="periodo === 'anno' && riassunto" :to="`/il-tuo-anno?anno=${annoDi(da)}`" class="blocco-lilac flex items-center justify-between gap-3">
      <span>
        <span class="block font-label text-[13px] text-fg-muted">Il riassunto</span>
        <span class="titolo block text-[38px] mt-3">Il tuo {{ annoDi(da) }}</span>
      </span>
      <span class="h-11 w-11 rounded-full bg-on-acc text-acc-lime flex items-center justify-center shrink-0">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
      </span>
    </NuxtLink>

    <section class="blocco-lime">
      <div class="font-label text-[13px] text-fg-muted">Spese di tutti i giorni{{ vista === 'io' && conQuota ? ', la tua parte' : '' }}</div>
      <div class="cifra text-[52px] mt-4 whitespace-nowrap">{{ euro0(somma(giorno)) }}</div>
      <p class="mt-2 text-[15px]">{{ frase }}</p>
      <p v-if="fraseAnnoPrima" class="mt-0.5 text-[15px]">{{ fraseAnnoPrima }}</p>
      <BarrePeriodo class="mt-4" v-bind="grafico" />
      <div v-if="fisse || lavoro" class="mt-4 pt-4 border-t border-border flex flex-col gap-2 text-[14px]">
        <div v-if="fisse" class="flex justify-between"><span>Fisse</span><span>{{ euro0(fisse) }}</span></div>
        <div v-if="lavoro" class="flex justify-between"><span>Tasse e lavoro</span><span>{{ euro0(lavoro) }}</span></div>
      </div>
    </section>

    <section v-if="cambi.length" class="card p-5">
      <h2 class="font-label text-[13px] text-fg-muted">Cosa è cambiato di più</h2>
      <NuxtLink v-for="c in cambi" :key="c.categoria.id" :to="linkCategoria(c.categoria.id)" class="mt-4 flex items-center gap-3">
        <IconaCategoria :nome="c.categoria.nome" :emoji="c.categoria.icona" />
        <span class="flex-1 min-w-0">
          <span class="block text-[15px] font-medium truncate">{{ c.categoria.nome }}</span>
          <span class="block text-[13px] text-fg-muted truncate">{{ c.motivo }}</span>
        </span>
        <FrecciaCambio :diff="c.diff" class="font-display text-[24px] tracking-[-0.02em]" />
      </NuxtLink>
    </section>

    <section v-if="righe.length" class="card p-5">
      <h2 class="font-label text-[13px] text-fg-muted">Tutte le categorie</h2>
      <NuxtLink v-for="r in righe" :key="r.id" :to="linkCategoria(r.id)" class="mt-4 flex items-center gap-3">
        <IconaCategoria :nome="r.nome" :emoji="r.icona" :size="32" />
        <span class="flex-1 min-w-0">
          <span class="block text-[15px] font-medium truncate">{{ r.nome }}</span>
          <span v-if="r.id === occhio" class="block text-[13px] text-fg-muted">la tieni d'occhio</span>
        </span>
        <span class="flex items-end gap-[3px] h-[26px]" aria-hidden="true">
          <i v-for="(v, i) in r.barre" :key="i" class="block w-2 rounded-sm" :class="i === attuale ? 'bg-fg' : 'bg-fg/20'"
            :style="{ height: v > 0 ? `${Math.max(3, (v / r.max) * 26)}px` : '2px' }" />
        </span>
        <span class="text-[15px] min-w-[60px] text-right whitespace-nowrap">{{ euro0(r.totale) }}</span>
      </NuxtLink>
    </section>
  </template>
</template>

<script setup lang="ts">
const props = defineProps<{ voci: Voce[]; periodo: Periodo; da: number; vista: Vista; conQuota: boolean; mioId: string }>()

const oggi = new Date()
const oggiMese = oggi.getFullYear() * 12 + oggi.getMonth()
const mesi = computed(() => mesiDi(props.periodo))
const primo = computed(() => primoMese(props.voci))

const confronto = computed(() => intervalli(props.da, mesi.value, mesi.value, oggi))
const ora = computed(() => nellIntervallo(props.voci, confronto.value.ora))
const siConfronta = (inizio: number) => inizio >= primo.value && props.da <= oggiMese && !appenaIniziato(confronto.value.ora)
const prima = computed(() => (siConfronta(confronto.value.prima.da) ? nellIntervallo(props.voci, confronto.value.prima) : null))

const soloGiorno = (v: Voce[]) => v.filter(x => x.gruppo === 'giorno')
const giorno = computed(() => soloGiorno(ora.value))
const fisse = computed(() => somma(ora.value.filter(v => v.gruppo === 'fisse')))
const lavoro = computed(() => somma(ora.value.filter(v => v.gruppo === 'lavoro')))

const stessaData = computed(() => (confronto.value.inCorso ? ', alla stessa data' : ''))
const frase = computed(() => {
  if (prima.value) {
    const nome = props.periodo === 'anno' ? `quelle del ${annoDi(props.da) - 1}` : mesiCorti(confronto.value.prima.da)
    return fraseDiff(somma(giorno.value) - somma(soloGiorno(prima.value)), nome) + stessaData.value
  }
  if (props.periodo === 'anno') {
    // mesi davvero vissuti: dal primo con dati fino a oggi (o a dicembre)
    const n = Math.min(oggiMese, props.da + 11) - Math.max(primo.value, props.da) + 1
    return n > 0 ? `${euro0(somma(giorno.value) / n)} al mese, in media` : ''
  }
  if (appenaIniziato(confronto.value.ora)) return 'Il trimestre è appena iniziato'
  return props.da + 2 < primo.value || props.da > oggiMese ? 'Nessuna spesa in questo periodo' : 'Il primo trimestre registrato'
})
// stesso trimestre dell'anno prima: toglie l'effetto della stagione, quando c'è la storia
const fraseAnnoPrima = computed(() => {
  if (props.periodo !== 'trimestre' || !siConfronta(props.da - 12)) return ''
  const i = intervalli(props.da, 3, 12, oggi).prima
  const diff = somma(giorno.value) - somma(soloGiorno(nellIntervallo(props.voci, i)))
  return fraseDiff(diff, `${mesiCorti(i.da)} ${annoDi(i.da)}`) + stessaData.value
})

// trimestre: gli ultimi quattro trimestri; anno: i dodici mesi
const colonne = computed(() => props.periodo === 'trimestre'
  ? [9, 6, 3, 0].map(x => ({ da: props.da - x, mesi: 3 }))
  : Array.from({ length: 12 }, (_, i) => ({ da: props.da + i, mesi: 1 })))
const attuale = computed(() => (props.periodo === 'trimestre' ? 3 : -1))
const grafico = computed(() => {
  const g = soloGiorno(props.voci)
  const valori = colonne.value.map(c => somma(nellIntervallo(g, c)))
  if (props.periodo === 'trimestre') {
    const nomi = colonne.value.map(c => mesiCorti(c.da))
    return { valori, etichette: nomi, nomi, evidenza: [3], conNumero: [0, 1, 2, 3], altezza: 84 }
  }
  const max = valori.indexOf(Math.max(...valori))
  return { valori, etichette: MESI_LUNGHI.map(m => m[0]!.toUpperCase()), nomi: MESI_LUNGHI, evidenza: [max], conNumero: [max], altezza: 96 }
})

const cambi = computed(() => (prima.value ? cambiPrincipali(ora.value, prima.value) : []))

const { leggi } = useOcchio()
const occhio = computed(() => leggi(props.mioId))
const righe = computed(() => {
  const barre = props.periodo === 'trimestre' ? colonne.value : [0, 3, 6, 9].map(i => ({ da: props.da + i, mesi: 3 }))
  const per = barre.map(b => perCategoria(nellIntervallo(props.voci, b)))
  return [...perCategoria(giorno.value).values()].map((c) => {
    const v = per.map(m => m.get(c.id)?.totale ?? 0)
    return { ...c, barre: v, max: Math.max(1, ...v) }
  }).sort((a, b) => Number(b.id === occhio.value) - Number(a.id === occhio.value) || b.totale - a.totale)
})

// il riassunto si apre da dicembre, o quando l'anno è finito, se c'è abbastanza da raccontare
const riassunto = computed(() =>
  props.vista === 'io' && oggiMese >= props.da + 11 && giorno.value.length >= 20)

const linkCategoria = (id: string) => ({ path: '/report-categoria', query: { id, vista: props.vista, periodo: props.periodo, da: props.da } })
</script>
