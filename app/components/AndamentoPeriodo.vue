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

    <p v-if="!ora.length && !prima?.length" class="card p-5 text-[14px] text-fg-muted">Nessuna spesa in questo periodo.</p>

    <template v-else>
      <!-- quello su cui si può decidere -->
      <section class="blocco-lime">
        <div class="text-[15px]">{{ vista === 'io' ? 'Le tue spese a scelta' : `Spese a scelta, tue e di ${altroNome}` }}</div>
        <div class="cifra text-[52px] mt-3 whitespace-nowrap">{{ euro0(somma(scelta)) }}</div>
        <p v-if="sceltaPrima" class="mt-2 text-[15px]">{{ differenza(somma(scelta), somma(sceltaPrima)) }} rispetto a {{ nomePrima }} ({{ euro0(somma(sceltaPrima)) }})</p>
        <p v-else-if="appenaIniziato(confronto.ora)" class="mt-2 text-[15px]">È troppo presto per un confronto</p>
        <ComposizioneQuota v-if="altroNome" class="mt-4 pt-4 border-t border-border" :voci="scelta" :vista="vista" :altro-nome="altroNome" />
      </section>

      <section v-if="righeScelta.length" class="card p-5">
        <h2 class="text-[17px] font-medium">A scelta</h2>
        <LegendaConfronto class="mt-2 text-fg-muted" :ora="nomeOra" :prima="prima ? nomePrima : ''" />
        <NuxtLink v-for="r in righeScelta" :key="r.id" :to="linkCategoria(r.id)" class="mt-5 flex gap-3">
          <IconaCategoria :nome="r.nome" :emoji="r.icona" />
          <span class="flex-1 min-w-0">
            <span class="flex items-baseline justify-between gap-3">
              <span class="text-[15px] font-medium truncate">{{ r.nome }}</span>
              <span v-if="r.prima !== null" class="text-[13px] whitespace-nowrap">{{ differenza(r.ora, r.prima) }}</span>
            </span>
            <span v-if="r.id === occhio" class="block text-[13px] text-fg-muted">la tieni d'occhio</span>
            <ConfrontoBarre class="mt-1.5" :ora="r.ora" :prima="r.prima" :massimo="massimo" :nome-ora="nomeOra" :nome-prima="nomePrima" />
          </span>
        </NuxtLink>
      </section>

      <!-- quello che serve comunque: i numeri ci sono, senza «in più» e «in meno» -->
      <section v-if="righeNecessarie.length" class="card p-5">
        <div class="flex items-baseline justify-between gap-3">
          <h2 class="text-[17px] font-medium">Necessarie</h2>
          <NuxtLink to="/categorie" class="freccia">Cambia</NuxtLink>
        </div>
        <table class="mt-3 w-full text-[14px]">
          <thead class="text-[13px] text-fg-muted">
            <tr>
              <th class="text-left font-normal"><span class="sr-only">Categoria</span></th>
              <th class="pl-3 text-right font-normal">{{ corto(confronto.ora) }}</th>
              <th v-if="prima" class="pl-3 text-right font-normal">{{ corto(confronto.prima) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in righeNecessarie" :key="r.id">
              <td class="pt-3"><NuxtLink :to="linkCategoria(r.id)" class="flex items-center gap-3"><IconaCategoria :nome="r.nome" :emoji="r.icona" :size="32" /><span class="text-[15px]">{{ r.nome }}</span></NuxtLink></td>
              <td class="pt-3 pl-3 text-right whitespace-nowrap">{{ euro0(r.ora) }}</td>
              <td v-if="r.prima !== null" class="pt-3 pl-3 text-right whitespace-nowrap text-fg-muted">{{ euro0(r.prima) }}</td>
            </tr>
            <tr class="font-medium">
              <td class="pt-4">Totale</td>
              <td class="pt-4 pl-3 text-right whitespace-nowrap">{{ euro0(somma(necessarie)) }}</td>
              <td v-if="prima" class="pt-4 pl-3 text-right whitespace-nowrap text-fg-muted">{{ euro0(somma(prima.filter(v => v.necessaria))) }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </template>
  </template>
</template>

<script setup lang="ts">
const props = defineProps<{ voci: Voce[]; periodo: Periodo; da: number; vista: Vista; altroNome: string; mioId: string }>()

const oggi = new Date()
const oggiMese = oggi.getFullYear() * 12 + oggi.getMonth()
const mesi = computed(() => mesiDi(props.periodo))
const primo = computed(() => primoMese(props.voci))

const confronto = computed(() => intervalli(props.da, mesi.value, mesi.value, oggi))
const ora = computed(() => nellIntervallo(props.voci, confronto.value.ora))
const prima = computed(() => (
  confronto.value.prima.da >= primo.value && props.da <= oggiMese && !appenaIniziato(confronto.value.ora)
    ? nellIntervallo(props.voci, confronto.value.prima)
    : null))
const nomeOra = computed(() => nomePeriodo(confronto.value.ora))
const nomePrima = computed(() => nomePeriodo(confronto.value.prima))
const corto = (i: Intervallo) => nomePeriodo({ ...i, fino: undefined })

const scelta = computed(() => ora.value.filter(v => !v.necessaria))
const sceltaPrima = computed(() => prima.value?.filter(v => !v.necessaria) ?? null)
const necessarie = computed(() => ora.value.filter(v => v.necessaria))

const { leggi } = useOcchio()
const occhio = computed(() => leggi(props.mioId))
const righeScelta = computed(() => affianca(scelta.value, sceltaPrima.value)
  .sort((a, b) => Number(b.id === occhio.value) - Number(a.id === occhio.value)))
const righeNecessarie = computed(() => affianca(necessarie.value, prima.value?.filter(v => v.necessaria) ?? null))
// una scala sola per tutte le barre: così si confrontano anche le categorie tra loro
const massimo = computed(() => Math.max(1, ...righeScelta.value.flatMap(r => [r.ora, r.prima ?? 0])))

// il riassunto si apre da dicembre, o quando l'anno è finito, se c'è abbastanza da raccontare
const riassunto = computed(() =>
  props.vista === 'io' && oggiMese >= props.da + 11 && ora.value.filter(v => v.gruppo === 'giorno').length >= 20)

const linkCategoria = (id: string) => ({ path: '/report-categoria', query: { id, vista: props.vista, periodo: props.periodo, da: props.da } })
</script>
