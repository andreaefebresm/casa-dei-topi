<template>
  <div class="min-h-screen bg-zinc-950 text-white pb-24">
    <header class="px-4 py-4 flex justify-between items-center border-b border-zinc-800">
      <button class="text-zinc-500" @click="router.push('/')">← Indietro</button>
      <h1 class="text-lg font-bold">Saldo</h1>
      <div class="w-12" />
    </header>

    <div v-if="loading || !pronto" class="flex items-center justify-center p-12">
      <div class="text-zinc-500">Caricamento…</div>
    </div>

    <div v-else-if="members.length !== 2" class="px-4 py-12 text-center text-zinc-500">
      Il regolamento è disponibile per household da due persone.
    </div>

    <div v-else class="px-4 py-6 flex flex-col gap-6">

      <!-- Saldo attuale -->
      <div class="bg-zinc-900 rounded-2xl px-4 py-5 text-center">
        <div v-if="debito" class="flex flex-col gap-1">
          <div class="text-zinc-400 text-sm">
            <span class="text-white font-semibold">{{ debito.da }}</span> deve a
            <span class="text-white font-semibold">{{ debito.a }}</span>
          </div>
          <div class="text-4xl font-black">€{{ debito.importo.toFixed(2) }}</div>
        </div>
        <div v-else class="text-zinc-400">Siete pari 🎉</div>
      </div>

      <!-- Registra pagamento -->
      <div>
        <h2 class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3">Registra un pagamento</h2>
        <div class="bg-zinc-900 rounded-2xl px-4 py-4 flex flex-col gap-3">
          <div class="flex flex-col gap-1">
            <span class="text-zinc-400 text-sm">Chi ha pagato</span>
            <div class="flex gap-2">
              <button v-for="m in members" :key="m.user_id"
                :class="daUser === m.user_id ? 'bg-white text-zinc-950' : 'bg-zinc-800 border border-zinc-700 text-zinc-400'"
                class="rounded-xl py-3 font-semibold flex-1" @click="daUser = m.user_id">{{ m.display_name }}</button>
            </div>
            <span class="text-zinc-600 text-xs">A {{ nomeAltro }}</span>
          </div>
          <label class="flex flex-col gap-1">
            <span class="text-zinc-400 text-sm">Importo</span>
            <input v-model="importo" type="text" inputmode="decimal" placeholder="0,00"
              class="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white" />
          </label>
          <label class="flex flex-col gap-1">
            <span class="text-zinc-400 text-sm">Data</span>
            <input v-model="data" type="date"
              class="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white" />
          </label>
          <label class="flex flex-col gap-1">
            <span class="text-zinc-400 text-sm">Nota (facoltativa)</span>
            <input v-model="nota" type="text" placeholder="es. bonifico"
              class="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-white" />
          </label>
          <p v-if="errore" class="text-red-400 text-sm">{{ errore }}</p>
          <button :disabled="salvando" class="bg-white text-zinc-950 font-bold py-3 rounded-xl disabled:opacity-40" @click="registra">
            {{ salvando ? 'Salvataggio…' : 'Registra pagamento' }}
          </button>
        </div>
      </div>

      <!-- Storico -->
      <div>
        <h2 class="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3">Storico regolamenti</h2>
        <div v-if="regolamenti.length === 0" class="text-zinc-600 text-sm text-center py-4">Nessun pagamento registrato</div>
        <div class="flex flex-col gap-2">
          <div v-for="r in regolamenti" :key="r.id" class="bg-zinc-900 rounded-2xl px-4 py-3 flex items-center gap-3">
            <div class="flex-1 min-w-0">
              <div class="font-medium">{{ nome(r.da_user) }} → {{ nome(r.a_user) }}</div>
              <div class="text-zinc-500 text-sm truncate">{{ formatData(r.data) }}<span v-if="r.nota"> · {{ r.nota }}</span></div>
            </div>
            <div class="font-bold text-lg shrink-0">€{{ Number(r.importo).toFixed(2) }}</div>
            <button class="text-zinc-600 text-sm ml-1" @click="elimina(r.id)">✕</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const router = useRouter()
const { household, members, loading, loadHousehold } = useHousehold()
const { calcola } = useSaldo()

const pronto = ref(false)
const regolamenti = ref<any[]>([])
const totals = ref<Record<string, number> | null>(null)

const daUser = ref('')
const importo = ref('')
const data = ref(new Date().toISOString().slice(0, 10))
const nota = ref('')
const errore = ref('')
const salvando = ref(false)

const nome = (id: string) => members.value.find(m => m.user_id === id)?.display_name || '—'
const nomeAltro = computed(() => nome(members.value.find(m => m.user_id !== daUser.value)?.user_id || ''))
const formatData = (d: string) => new Date(d).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' })

const debito = computed(() => {
  if (!totals.value) return null
  const debitore = members.value.find(m => (totals.value![m.user_id] ?? 0) < -0.01)
  const creditore = members.value.find(m => (totals.value![m.user_id] ?? 0) > 0.01)
  if (!debitore || !creditore) return null
  return {
    daId: debitore.user_id,
    da: debitore.display_name,
    a: creditore.display_name,
    importo: Math.round(Math.abs(totals.value[debitore.user_id] ?? 0) * 100) / 100
  }
})

async function carica() {
  if (!household.value) return
  const hid = household.value.id

  const { data: s } = await supabase.from('spese')
    .select('id, data, importo, categoria_id, ambito, pagatore_tipo, chi_paga, arch')
    .eq('household_id', hid).eq('arch', false).eq('ambito', 'condivisa') as any

  const { data: r } = await (supabase as any).from('regolamenti').select('*')
    .eq('household_id', hid).order('data', { ascending: false }).order('created_at', { ascending: false })
  regolamenti.value = r || []

  totals.value = await calcola(s || [], members.value, hid)

  if (debito.value) {
    daUser.value = debito.value.daId
    importo.value = String(debito.value.importo).replace('.', ',')
  } else if (!daUser.value) {
    daUser.value = members.value[0]?.user_id || ''
  }
}

onMounted(async () => {
  await loadHousehold()
  if (members.value.length === 2) await carica()
  pronto.value = true
})

async function registra() {
  errore.value = ''
  const amt = parseFloat(importo.value.replace(',', '.').replace(/[^0-9.]/g, ''))
  if (!amt || amt <= 0) { errore.value = 'Importo non valido'; return }
  const aUser = members.value.find(m => m.user_id !== daUser.value)?.user_id
  if (!daUser.value || !aUser) { errore.value = 'Seleziona chi ha pagato'; return }

  salvando.value = true
  const { data: { session } } = await supabase.auth.getSession()
  const { error } = await (supabase as any).from('regolamenti').insert({
    household_id: household.value.id,
    da_user: daUser.value,
    a_user: aUser,
    importo: amt,
    data: data.value,
    nota: nota.value.trim() || null,
    created_by: session?.user.id
  })
  salvando.value = false
  if (error) { errore.value = error.message; return }

  nota.value = ''
  importo.value = ''
  await carica()
}

async function elimina(id: string) {
  if (!confirm('Eliminare questo pagamento? Il saldo verrà ricalcolato.')) return
  const { error } = await (supabase as any).from('regolamenti').delete().eq('id', id)
  if (!error) await carica()
}
</script>
