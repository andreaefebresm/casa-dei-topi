<template>
  <div class="min-h-screen app-bg text-ink font-sans">
    <header class="px-5 pt-5 pb-2 flex justify-between items-center">
      <button
        class="h-11 w-11 rounded-full bg-card shadow-float flex items-center justify-center text-ink"
        aria-label="Indietro"
        @click="router.push('/')"
      >←</button>
      <h1 class="font-display text-2xl">Aggiungi</h1>
      <div class="w-11" />
    </header>

    <div class="px-4 pt-4 pb-40 flex flex-col gap-5">
      <!-- Tipo -->
      <div class="grid grid-cols-2 gap-2 p-1.5 rounded-full bg-card shadow-float">
        <button
          :class="tipo === 'spesa' ? 'bg-nav text-navfg' : 'text-mute'"
          class="rounded-full py-3 font-label text-[12px] uppercase tracking-[0.14em] flex items-center justify-center gap-2"
          @click="tipo = 'spesa'"
        >
          <span class="h-2 w-2 rounded-full bg-uscite" />
          Uscita
        </button>
        <button
          :class="tipo === 'guadagno' ? 'bg-nav text-navfg' : 'text-mute'"
          class="rounded-full py-3 font-label text-[12px] uppercase tracking-[0.14em] flex items-center justify-center gap-2"
          @click="tipo = 'guadagno'"
        >
          <span class="h-2 w-2 rounded-full bg-entrate" />
          Entrata
        </button>
      </div>

      <!-- Importo -->
      <div class="hero-grad rounded-[32px] shadow-float px-6 py-6">
        <p class="font-label text-[11px] uppercase tracking-[0.18em] text-mute mb-2">Importo</p>
        <div class="flex items-center gap-2">
          <span class="font-display text-4xl text-mute">€</span>
          <input
            v-model="importo"
            type="text"
            inputmode="decimal"
            placeholder="0,00"
            class="bg-transparent text-ink font-display text-[56px] leading-none w-full outline-none placeholder:text-mute/40"
          />
        </div>
      </div>

      <!-- Chi paga (solo se più di un membro) -->
      <div v-if="members.length > 1">
        <label class="font-label text-[11px] uppercase tracking-[0.18em] text-mute mb-2 block px-1">
          {{ tipo === 'guadagno' ? 'Chi ha guadagnato' : 'Chi ha pagato' }}
        </label>
        <div class="grid gap-2" :style="{ gridTemplateColumns: `repeat(${colonnePagatore}, minmax(0, 1fr))` }">
          <button
            v-for="m in members"
            :key="m.user_id"
            :class="pagatoreTipo === 'membro' && chiPaga === m.user_id ? 'bg-nav text-navfg' : 'bg-card text-mute border border-line'"
            class="rounded-full py-3 text-sm font-medium truncate px-3"
            @click="pagatoreTipo = 'membro'; chiPaga = m.user_id"
          >{{ m.display_name }}</button>
          <button
            v-if="mostraComune"
            :class="pagatoreTipo === 'comune' ? 'bg-nav text-navfg' : 'bg-card text-mute border border-line'"
            class="rounded-full py-3 text-sm font-medium"
            @click="pagatoreTipo = 'comune'; chiPaga = ''"
          >Comune</button>
        </div>
      </div>

      <!-- Ambito (solo se più di un membro e tipo spesa) -->
      <div v-if="tipo === 'spesa' && members.length > 1">
        <label class="font-label text-[11px] uppercase tracking-[0.18em] text-mute mb-2 block px-1">Ambito</label>
        <div class="grid grid-cols-2 gap-2">
          <button
            :class="ambito === 'condivisa' ? 'bg-nav text-navfg' : 'bg-card text-mute border border-line'"
            class="rounded-full py-3 text-sm font-medium flex items-center justify-center gap-2"
            @click="ambito = 'condivisa'"
          >
            <span class="h-2 w-2 rounded-full bg-condivisa" />
            Condivisa
          </button>
          <button
            :class="ambito === 'privata' ? 'bg-nav text-navfg' : 'bg-card text-mute border border-line'"
            class="rounded-full py-3 text-sm font-medium flex items-center justify-center gap-2"
            @click="ambito = 'privata'"
          >
            <span class="h-2 w-2 rounded-full bg-privata" />
            Privata
          </button>
        </div>
      </div>

      <!-- Per chi (solo sulle spese private) -->
      <div v-if="tipo === 'spesa' && ambito === 'privata' && members.length > 1">
        <label class="font-label text-[11px] uppercase tracking-[0.18em] text-mute mb-2 block px-1">Per chi</label>
        <div class="grid gap-2" :style="{ gridTemplateColumns: `repeat(${members.length}, minmax(0, 1fr))` }">
          <button
            v-for="m in members"
            :key="m.user_id"
            :class="perChi === m.user_id ? 'bg-nav text-navfg' : 'bg-card text-mute border border-line'"
            class="rounded-full py-3 text-sm font-medium truncate px-3"
            @click="perChi = m.user_id"
          >{{ m.display_name }}</button>
        </div>
      </div>

      <!-- Categoria -->
      <div>
        <label class="font-label text-[11px] uppercase tracking-[0.18em] text-mute mb-2 block px-1">Categoria</label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="c in categorieFiltrate"
            :key="c.id"
            :class="categoriaId === c.id ? 'bg-nav text-navfg' : 'bg-card text-mute border border-line'"
            class="rounded-full px-3.5 py-2 text-sm flex items-center gap-1.5"
            @click="categoriaId = c.id"
          >{{ c.icon }} {{ c.name }}</button>
        </div>
      </div>

      <!-- Descrizione -->
      <div>
        <label class="font-label text-[11px] uppercase tracking-[0.18em] text-mute mb-2 block px-1">Descrizione</label>
        <input
          v-model="descrizione"
          type="text"
          placeholder="es. cena da Mario, stipendio…"
          class="w-full bg-card border border-line rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute/60 outline-none focus:border-ink"
        />
      </div>

      <!-- Data -->
      <div>
        <label class="font-label text-[11px] uppercase tracking-[0.18em] text-mute mb-2 block px-1">Data</label>
        <input
          v-model="data"
          type="date"
          class="w-full bg-card border border-line rounded-2xl px-4 py-3.5 text-ink outline-none focus:border-ink"
        />
      </div>

      <p v-if="error" class="text-ink text-sm flex items-center gap-2 px-1">
        <span class="h-2 w-2 rounded-full bg-over shrink-0" />
        {{ error }}
      </p>

      <button
        :disabled="loading"
        class="plus-grad text-solid shadow-float font-label text-[12px] uppercase tracking-[0.18em] py-4 rounded-full disabled:opacity-40"
        @click="submit"
      >
        {{ loading ? 'Salvataggio…' : tipo === 'guadagno' ? '+ Aggiungi entrata' : '+ Aggiungi spesa' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const router = useRouter()
const { members, household, loadHousehold } = useHousehold()

const tipo = ref<'spesa' | 'guadagno'>('spesa')
const importo = ref('')
const pagatoreTipo = ref<'membro' | 'comune'>('membro')
const chiPaga = ref('')
const ambito = ref<'condivisa' | 'privata'>('condivisa')
const perChi = ref('')
const categoriaId = ref('')
const descrizione = ref('')
const data = ref(new Date().toISOString().split('T')[0])
const loading = ref(false)
const error = ref('')

const categorie = ref<any[]>([])

const mostraComune = computed(() => !!household.value?.has_conto_comune && ambito.value === 'condivisa')

const colonnePagatore = computed(() => mostraComune.value ? members.value.length + 1 : members.value.length)

const categorieFiltrate = computed(() =>
  categorie.value.filter(c => c.type === tipo.value && !c.is_hidden)
)

onMounted(async () => {
  await loadHousehold()
  if (members.value.length > 0) {
    chiPaga.value = members.value[0].user_id
    perChi.value = members.value[0].user_id
  }

  const { data: cats } = await supabase
    .from('categories')
    .select('*')
    .eq('household_id', household.value?.id) as any
  categorie.value = cats || []
  if (categorieFiltrate.value.length > 0) categoriaId.value = categorieFiltrate.value[0].id
})

watch(tipo, () => {
  categoriaId.value = categorieFiltrate.value[0]?.id || ''
})

// "Comune" come pagatore ha senso solo sulle spese condivise: se si passa a privata
// mentre era selezionato, si torna su un pagatore persona
watch(ambito, (nuovo) => {
  if (nuovo === 'privata' && pagatoreTipo.value === 'comune') {
    pagatoreTipo.value = 'membro'
    chiPaga.value = members.value[0]?.user_id || ''
  }
  if (nuovo === 'privata' && !perChi.value) {
    perChi.value = chiPaga.value || members.value[0]?.user_id || ''
  }
})

async function submit() {
  const amt = parseFloat(importo.value.replace(',', '.').replace(/[^0-9.]/g, ''))
  if (!amt || amt <= 0) { error.value = 'Importo non valido'; return }
  if (pagatoreTipo.value === 'membro' && !chiPaga.value) { error.value = 'Seleziona chi ha pagato'; return }
  if (!categoriaId.value) { error.value = 'Seleziona una categoria'; return }

  loading.value = true
  error.value = ''

  const { data: { session } } = await supabase.auth.getSession()

  try {
    if (tipo.value === 'spesa') {
      // spesa_per: 'comune' se condivisa, beneficiario esplicito se privata
      const spesaPerValue = members.value.length === 1
        ? members.value[0].user_id
        : ambito.value === 'condivisa'
          ? 'comune'
          : perChi.value

      const { error: err } = await supabase.from('spese').insert({
        household_id: household.value.id,
        data: data.value,
        importo: amt,
        categoria_id: categoriaId.value,
        pagatore_tipo: pagatoreTipo.value,
        chi_paga: pagatoreTipo.value === 'membro' ? chiPaga.value : null,
        ambito: ambito.value,
        rivelata: false,
        spesa_per: spesaPerValue,
        descrizione: descrizione.value,
        created_by: session?.user.id
      } as any)
      if (err) throw err
    } else {
      const { error: err } = await supabase.from('guadagni').insert({
        household_id: household.value.id,
        data: data.value,
        importo: amt,
        categoria_id: categoriaId.value,
        chi_guadagna: chiPaga.value,
        descrizione: descrizione.value,
        created_by: session?.user.id
      } as any)
      if (err) throw err
    }

    router.push('/')
  } catch (e: any) {
    error.value = e.message
  }
  loading.value = false
}
</script>
