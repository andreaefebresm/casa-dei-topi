<template>
  <div class="min-h-screen bg-zinc-950 text-white">
    <header class="px-4 py-4 flex justify-between items-center border-b border-zinc-800">
      <button class="text-zinc-500" @click="router.push('/')">← Indietro</button>
      <h1 class="text-lg font-bold">Aggiungi</h1>
      <div class="w-12" />
    </header>

    <div class="px-4 py-6 flex flex-col gap-6">
      <!-- Tipo -->
      <div class="grid grid-cols-2 gap-2">
        <button
          :class="tipo === 'spesa' ? 'bg-red-950 border-red-700 text-red-300' : 'bg-zinc-900 border-zinc-700 text-zinc-400'"
          class="border rounded-xl py-3 font-semibold"
          @click="tipo = 'spesa'"
        >↑ Uscita</button>
        <button
          :class="tipo === 'guadagno' ? 'bg-green-950 border-green-700 text-green-300' : 'bg-zinc-900 border-zinc-700 text-zinc-400'"
          class="border rounded-xl py-3 font-semibold"
          @click="tipo = 'guadagno'"
        >↓ Entrata</button>
      </div>

      <!-- Importo -->
      <div class="bg-zinc-900 rounded-2xl px-4 py-3 flex items-center gap-2">
        <span class="text-zinc-500 text-2xl font-bold">€</span>
        <input
          v-model="importo"
          type="text"
          inputmode="decimal"
          placeholder="0,00"
          class="bg-transparent text-white text-5xl font-black w-full outline-none placeholder-zinc-700"
        />
      </div>

      <!-- Chi paga (solo se più di un membro) -->
      <div v-if="members.length > 1">
        <label class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2 block">
          {{ tipo === 'guadagno' ? 'Chi ha guadagnato' : 'Chi ha pagato' }}
        </label>
        <div class="grid gap-2" :class="`grid-cols-${mostraComune ? members.length + 1 : members.length}`">
          <button
            v-for="m in members"
            :key="m.user_id"
            :class="pagatoreTipo === 'membro' && chiPaga === m.user_id ? 'bg-white text-zinc-950' : 'bg-zinc-900 border border-zinc-700 text-zinc-400'"
            class="rounded-xl py-3 font-semibold"
            @click="pagatoreTipo = 'membro'; chiPaga = m.user_id"
          >{{ m.display_name }}</button>
          <button
            v-if="mostraComune"
            :class="pagatoreTipo === 'comune' ? 'bg-white text-zinc-950' : 'bg-zinc-900 border border-zinc-700 text-zinc-400'"
            class="rounded-xl py-3 font-semibold"
            @click="pagatoreTipo = 'comune'; chiPaga = ''"
          >Comune</button>
        </div>
      </div>

      <!-- Ambito (solo se più di un membro e tipo spesa) -->
      <div v-if="tipo === 'spesa' && members.length > 1">
        <label class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2 block">Ambito</label>
        <div class="grid grid-cols-2 gap-2">
          <button
            :class="ambito === 'condivisa' ? 'bg-white text-zinc-950' : 'bg-zinc-900 border border-zinc-700 text-zinc-400'"
            class="rounded-xl py-3 font-semibold"
            @click="ambito = 'condivisa'"
          >Condivisa</button>
          <button
            :class="ambito === 'privata' ? 'bg-white text-zinc-950' : 'bg-zinc-900 border border-zinc-700 text-zinc-400'"
            class="rounded-xl py-3 font-semibold"
            @click="ambito = 'privata'"
          >Privata</button>
        </div>
      </div>

      <!-- Per chi (solo sulle spese private) -->
      <div v-if="tipo === 'spesa' && ambito === 'privata' && members.length > 1">
        <label class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2 block">Per chi</label>
        <div class="grid gap-2" :class="`grid-cols-${members.length}`">
          <button
            v-for="m in members"
            :key="m.user_id"
            :class="perChi === m.user_id ? 'bg-white text-zinc-950' : 'bg-zinc-900 border border-zinc-700 text-zinc-400'"
            class="rounded-xl py-3 font-semibold text-sm"
            @click="perChi = m.user_id"
          >{{ m.display_name }}</button>
        </div>
      </div>

      <!-- Categoria -->
      <div>
        <label class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2 block">Categoria</label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="c in categorieFiltrate"
            :key="c.id"
            :class="categoriaId === c.id ? 'bg-white text-zinc-950' : 'bg-zinc-900 border border-zinc-700 text-zinc-400'"
            class="rounded-full px-3 py-1.5 text-sm flex items-center gap-1"
            @click="categoriaId = c.id"
          >{{ c.icon }} {{ c.name }}</button>
        </div>
      </div>

      <!-- Descrizione -->
      <div>
        <label class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2 block">Descrizione</label>
        <input
          v-model="descrizione"
          type="text"
          placeholder="es. cena da Mario, stipendio…"
          class="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-600 outline-none focus:border-white"
        />
      </div>

      <!-- Data -->
      <div>
        <label class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2 block">Data</label>
        <input
          v-model="data"
          type="date"
          class="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none focus:border-white"
        />
      </div>

      <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>

      <button
        :disabled="loading"
        class="bg-white text-zinc-950 font-bold py-4 rounded-2xl disabled:opacity-40 mb-16"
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