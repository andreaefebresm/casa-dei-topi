<template>
  <div class="min-h-screen app-bg text-ink font-sans pb-40">
    <header class="px-5 pt-5 pb-2 flex justify-between items-center">
      <button
        class="h-11 w-11 rounded-full bg-card shadow-float flex items-center justify-center"
        aria-label="Indietro"
        @click="router.push('/')"
      >←</button>
      <h1 class="font-display text-2xl">Saldo</h1>
      <div class="w-11" />
    </header>

    <div v-if="loading || !pronto" class="flex items-center justify-center p-12">
      <div class="font-label text-[11px] uppercase tracking-[0.18em] text-mute">Caricamento…</div>
    </div>

    <div v-else-if="members.length !== 2" class="px-6 py-12 text-center text-mute">
      Il regolamento è disponibile per household da due persone.
    </div>

    <div v-else class="px-4 py-4 flex flex-col gap-8">

      <!-- Saldo attuale -->
      <div class="hero-grad rounded-[32px] shadow-float px-6 py-8 text-center">
        <div v-if="debito" class="flex flex-col gap-2">
          <div class="text-mute text-sm">
            <span class="text-ink font-medium">{{ debito.da }}</span> deve a
            <span class="text-ink font-medium">{{ debito.a }}</span>
          </div>
          <div class="font-display text-[56px] leading-none">€{{ f2(debito.importo) }}</div>
        </div>
        <div v-else class="font-display text-3xl">Siete pari 🎉</div>
      </div>

      <!-- Registra pagamento -->
      <div>
        <h2 class="font-display text-2xl mb-3 px-1">Registra un pagamento</h2>
        <div class="bg-card rounded-[28px] shadow-float px-4 py-5 flex flex-col gap-4">
          <div class="flex flex-col gap-2">
            <span class="font-label text-[11px] uppercase tracking-[0.18em] text-mute px-1">Chi ha pagato</span>
            <div class="flex gap-2">
              <button v-for="m in members" :key="m.user_id"
                :class="daUser === m.user_id ? 'bg-nav text-navfg' : 'bg-paper border border-line text-mute'"
                class="rounded-full py-3 text-sm font-medium flex-1 truncate px-3" @click="daUser = m.user_id">{{ m.display_name }}</button>
            </div>
            <span class="text-mute text-xs px-1">A {{ nomeAltro }}</span>
          </div>
          <label class="flex flex-col gap-2">
            <span class="font-label text-[11px] uppercase tracking-[0.18em] text-mute px-1">Importo</span>
            <input v-model="importo" type="text" inputmode="decimal" placeholder="0,00"
              class="bg-paper border border-line rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute/60 outline-none focus:border-ink" />
          </label>
          <label class="flex flex-col gap-2">
            <span class="font-label text-[11px] uppercase tracking-[0.18em] text-mute px-1">Data</span>
            <input v-model="data" type="date"
              class="bg-paper border border-line rounded-2xl px-4 py-3.5 text-ink outline-none focus:border-ink" />
          </label>
          <label class="flex flex-col gap-2">
            <span class="font-label text-[11px] uppercase tracking-[0.18em] text-mute px-1">Nota (facoltativa)</span>
            <input v-model="nota" type="text" placeholder="es. bonifico"
              class="bg-paper border border-line rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute/60 outline-none focus:border-ink" />
          </label>
          <p v-if="errore" class="text-ink text-sm flex items-center gap-2 px-1">
            <span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ errore }}
          </p>
          <button :disabled="salvando"
            class="plus-grad text-solid shadow-float font-label text-[12px] uppercase tracking-[0.18em] py-4 rounded-full disabled:opacity-40"
            @click="registra">
            {{ salvando ? 'Salvataggio…' : 'Registra pagamento' }}
          </button>
        </div>
      </div>

      <!-- Storico -->
      <div>
        <h2 class="font-display text-2xl mb-3 px-1">Storico regolamenti</h2>
        <div v-if="regolamenti.length === 0" class="font-label text-[11px] uppercase tracking-[0.18em] text-mute text-center py-6">Nessun pagamento registrato</div>
        <div class="flex flex-col gap-2.5">
          <div v-for="r in regolamenti" :key="r.id" class="bg-card rounded-[24px] shadow-float px-4 py-3.5 flex items-center gap-3">
            <div class="flex-1 min-w-0">
              <div class="font-medium truncate">{{ nome(r.da_user) }} → {{ nome(r.a_user) }}</div>
              <div class="text-mute text-sm truncate">{{ formatData(r.data) }}<span v-if="r.nota"> · {{ r.nota }}</span></div>
            </div>
            <div class="font-display text-xl shrink-0">€{{ f2(Number(r.importo)) }}</div>
            <button class="h-8 w-8 rounded-full bg-paper text-mute text-sm flex items-center justify-center shrink-0"
              aria-label="Elimina pagamento" @click="elimina(r.id)">✕</button>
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

const f2 = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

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
