<template>
  <div class="fixed inset-0 app-bg font-sans text-on-acc">
    <div class="relative mx-auto h-full max-w-[480px] overflow-hidden transition-colors duration-300" :class="sfondo"
      style="padding: max(16px, env(safe-area-inset-top)) 22px max(24px, env(safe-area-inset-bottom))">

      <!-- a che punto sei, e chiudi -->
      <div class="relative z-20 flex items-center gap-3">
        <div class="flex flex-1 gap-1" role="img" :aria-label="`Schermata ${passo + 1} di ${schermate.length}`">
          <i v-for="(s, i) in schermate" :key="s" class="block h-[3px] flex-1 rounded-full bg-current" :class="i <= passo ? '' : 'opacity-25'" />
        </div>
        <button type="button" aria-label="Chiudi" class="-mr-2 h-11 w-11 flex items-center justify-center" @click="chiudi">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </div>

      <p v-if="caricamento" class="absolute inset-0 flex items-center justify-center text-[15px]">Caricamento…</p>
      <p v-else-if="errore" class="mt-10 text-[17px]">Non riesco a leggere le spese. Riprova tra poco.</p>
      <p v-else-if="!schermate.length" class="mt-10 text-[17px]">Nel {{ anno }} non ci sono abbastanza spese per un riassunto.</p>

      <template v-else>
        <!-- si tocca a destra per andare avanti, a sinistra per tornare -->
        <button type="button" aria-label="Indietro" class="absolute inset-y-0 left-0 z-10 w-1/3" :disabled="passo === 0" @click="passo--" />
        <button v-if="passo < schermate.length - 1" type="button" aria-label="Avanti" class="absolute inset-y-0 right-0 z-10 w-2/3" @click="passo++" />

        <Transition name="storia" mode="out-in">
          <section :key="schermata" class="flex flex-col" style="height: calc(100% - 44px)" aria-live="polite">

            <template v-if="schermata === 'inizio'">
              <svg viewBox="0 0 100 100" class="mx-auto mt-[8vh] w-[70%]" fill="currentColor" aria-hidden="true">
                <g transform="translate(-2.7 0)"><path d="M50 50 L84 50 A34 34 0 1 1 67 20.56 Z"/><path d="M50 50 L84 50 A34 34 0 0 0 67 20.56 Z" transform="translate(5.5 -3.2)"/></g>
              </svg>
              <h1 class="titolo mt-auto text-[64px]">Il tuo<br>{{ anno }}</h1>
              <p class="mt-4 text-[17px]">{{ inizio }}</p>
            </template>

            <template v-else-if="schermata === 'mesi'">
              <h2 class="titolo mt-4 text-[48px]">{{ maiuscola(MESI_LUNGHI[mesePieno]!) }} è stato il mese più pieno</h2>
              <p class="mt-4 text-[17px]">{{ euro0(valoriMesi[mesePieno]!) }}<template v-if="meseLeggero !== mesePieno">. Il più leggero {{ MESI_LUNGHI[meseLeggero] }}, {{ euro0(valoriMesi[meseLeggero]!) }}</template>.</p>
              <BarrePeriodo class="mt-auto barre-storia" :valori="valoriMesi" :nomi="MESI_LUNGHI" :etichette="MESI_LUNGHI.map(m => m[0]!.toUpperCase())"
                :evidenza="[mesePieno]" :con-numero="[mesePieno, meseLeggero]" :altezza="260" />
            </template>

            <template v-else-if="schermata === 'categorie'">
              <h2 class="titolo mt-4 text-[48px]">I tuoi soldi sono andati qui</h2>
              <div class="mt-auto flex flex-col gap-2">
                <div v-for="(c, i) in prime" :key="c.id" class="flex min-h-[112px] flex-col justify-between rounded-[24px] p-4" :class="i === 0 ? 'bg-acc-lime' : i === 1 ? 'bg-acc-sage' : 'bg-acc-sand'"
                  :style="{ height: `${[21, 18, 15][i]}vh` }">
                  <span class="self-start rounded-[14px] bg-white p-1"><IconaCategoria :nome="c.nome" :emoji="c.icona" :size="36" /></span>
                  <span class="flex items-baseline justify-between gap-3 font-display text-[28px] leading-none tracking-[-0.02em]">
                    <span class="truncate pb-1">{{ c.nome }}</span><span class="whitespace-nowrap">{{ euro0(c.totale) }}</span>
                  </span>
                </div>
              </div>
            </template>

            <template v-else-if="schermata === 'tendenze'">
              <div v-for="t in tendenzeMostrate" :key="t.categoria.id" class="flex flex-1 flex-col"
                :class="t.diff < 0 && tendenzeMostrate.length > 1 ? 'mt-6 -mx-[22px] -mb-6 rounded-t-[32px] bg-on-acc px-[22px] pb-7 pt-6 text-white' : 'pt-3'">
                <p class="text-[17px]">{{ t.diff > 0 ? 'Salita' : 'Scesa' }} {{ t.sempre ? 'ogni trimestre' : 'da inizio anno' }}</p>
                <h2 class="titolo mt-auto text-[52px] break-words">{{ t.categoria.nome }}</h2>
                <div class="mt-4 flex justify-between">
                  <span v-for="(v, i) in t.valori" :key="i">
                    <span class="block font-display text-[26px] leading-none tracking-[-0.02em]">{{ euro0(v) }}</span>
                    <span class="mt-1.5 block text-[12px]">{{ mesiCorti(trimestrePartenza(t.valori.length) + i * 3) }}</span>
                  </span>
                </div>
              </div>
            </template>

            <template v-else-if="schermata === 'insieme'">
              <svg viewBox="0 0 340 200" class="mt-[7vh] w-full" aria-hidden="true"><circle cx="100" cy="100" r="98" fill="currentColor"/><circle cx="240" cy="100" r="90" fill="none" stroke="currentColor" stroke-width="16"/></svg>
              <h2 class="titolo mt-auto text-[52px]">Insieme avete diviso {{ insieme.numero }} spese</h2>
              <p class="mt-4 text-[17px]">{{ euro0(insieme.totale) }}.<template v-if="insieme.prima"> La categoria più vostra: {{ insieme.prima }}.</template></p>
            </template>

            <template v-else>
              <h2 class="titolo mt-4 text-[48px]">Cosa vuoi tenere d'occhio nel {{ anno + 1 }}?</h2>
              <div class="relative z-20 mt-auto flex flex-wrap gap-2 overflow-y-auto">
                <button v-for="c in scelte" :key="c.id" type="button" :aria-pressed="occhio === c.id"
                  class="flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-[15px]"
                  :class="occhio === c.id ? 'bg-acc-lime text-on-acc' : 'bg-white/15 text-white'" @click="occhio = occhio === c.id ? '' : c.id">
                  <IconaCategoria :nome="c.nome" :emoji="c.icona" :size="32" />{{ c.nome }}
                </button>
              </div>
              <button type="button" class="relative z-20 mt-6 h-[52px] w-full shrink-0 rounded-full bg-white text-[15px] font-medium text-on-acc" @click="finito">Fatto</button>
            </template>
          </section>
        </Transition>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const oggi = new Date()
const oggiMese = oggi.getFullYear() * 12 + oggi.getMonth()
const anno = Number(useRoute().query.anno) || (oggi.getMonth() === 11 ? oggi.getFullYear() : oggi.getFullYear() - 1)
const gennaio = anno * 12
const incompleto = oggi.getFullYear() === anno

const { carica, caricamento, errore, mioId, hasPartner, voci } = useAndamento()
const { leggi, scrivi } = useOcchio()
const occhio = ref('')

const limite = intervalli(gennaio, 12, 12, oggi).ora
const mie = computed(() => voci('io'))
const dellAnno = computed(() => nellIntervallo(mie.value, limite).filter(v => v.gruppo === 'giorno'))
const primo = computed(() => primoMese(mie.value))

const maiuscola = (t: string) => t[0]!.toUpperCase() + t.slice(1)
const inizio = computed(() => {
  const n = `${dellAnno.value.length} spese di tutti i giorni`
  if (incompleto) return `${n}, fino al ${oggi.getDate()} ${MESI_LUNGHI[oggi.getMonth()]}.`
  return primo.value > gennaio ? `${n}, da ${MESI_LUNGHI[primo.value % 12]}.` : `${n}, dodici mesi.`
})

// ---------- mesi ----------
const valoriMesi = computed(() => Array.from({ length: 12 }, (_, i) => somma(nellIntervallo(dellAnno.value, { da: gennaio + i, mesi: 1 }))))
const mesePieno = computed(() => valoriMesi.value.indexOf(Math.max(...valoriMesi.value)))
// il più leggero solo tra i mesi interi e con dati: il primo e quello in corso possono essere a metà
const meseLeggero = computed(() => {
  let m = mesePieno.value
  valoriMesi.value.forEach((v, i) => {
    const k = gennaio + i
    if (v > 0 && k < oggiMese && (k > primo.value || k === gennaio) && v < valoriMesi.value[m]!) m = i
  })
  return m
})

// ---------- categorie ----------
const categorie = computed(() => [...perCategoria(dellAnno.value).values()].filter(c => c.totale > 0).sort((a, b) => b.totale - a.totale))
const prime = computed(() => categorie.value.slice(0, 3))
const scelte = computed(() => categorie.value.slice(0, 8))

const tendenzeMostrate = computed(() => {
  const { su, giu } = tendenzeAnno(mie.value, anno, primo.value, oggi)
  return [su, giu].filter(t => t !== null)
})
// i trimestri mostrati sono gli ultimi interi dell'anno
const trimestrePartenza = (n: number) => {
  const interi = [0, 3, 6, 9].map(i => gennaio + i).filter(da => da >= primo.value && da + 3 <= oggiMese)
  return interi[interi.length - n]!
}

// ---------- insieme: solo le condivise, senza dire chi ha messo di più ----------
const insieme = computed(() => {
  const v = nellIntervallo(voci('noi'), limite)
  const prima = [...perCategoria(v.filter(x => x.gruppo === 'giorno')).values()].sort((a, b) => b.totale - a.totale)[0]
  return { numero: v.length, totale: somma(v), prima: prima?.nome ?? '' }
})

// ---------- schermate ----------
type Schermata = 'inizio' | 'mesi' | 'categorie' | 'tendenze' | 'insieme' | 'occhio'
const schermate = computed<Schermata[]>(() => {
  if (dellAnno.value.length < 20) return []
  const s: Schermata[] = ['inizio', 'mesi', 'categorie']
  if (tendenzeMostrate.value.length) s.push('tendenze')
  if (hasPartner.value && insieme.value.numero > 1) s.push('insieme')
  return [...s, 'occhio']
})
const passo = ref(0)
const schermata = computed(() => schermate.value[passo.value])
const SFONDI: Record<Schermata, string> = {
  inizio: 'bg-acc-lime', mesi: 'bg-acc-lilac', categorie: 'bg-white', tendenze: 'bg-acc-sage', insieme: 'bg-acc-sand', occhio: 'bg-on-acc text-white'
}
const sfondo = computed(() => (schermata.value ? SFONDI[schermata.value] : 'bg-acc-lime'))

const router = useRouter()
const chiudi = () => (window.history.state?.back ? router.back() : router.push({ path: '/report', query: { periodo: 'anno', mese: `${anno}-12` } }))
function finito() {
  scrivi(mioId.value, occhio.value)
  chiudi()
}
function tasto(e: KeyboardEvent) {
  if (e.key === 'ArrowRight' && passo.value < schermate.value.length - 1) passo.value++
  else if (e.key === 'ArrowLeft' && passo.value > 0) passo.value--
  else if (e.key === 'Escape') chiudi()
}
onMounted(async () => {
  window.addEventListener('keydown', tasto)
  await carica()
  occhio.value = leggi(mioId.value)
})
onUnmounted(() => window.removeEventListener('keydown', tasto))
</script>

<style scoped>
/* dentro la storia il testo è sempre scuro, anche con il tema scuro */
.barre-storia { --fg: var(--on-acc); --fg-muted: 50 48 40; }
.storia-enter-active, .storia-leave-active { transition: opacity .18s ease, transform .18s ease; }
.storia-enter-from { opacity: 0; transform: translateY(10px); }
.storia-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .storia-enter-active, .storia-leave-active { transition: none; }
}
</style>
