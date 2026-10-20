<template>
  <div class="min-h-screen app-bg text-ink font-sans pb-40">

    <div v-if="loading || !pronto" class="flex items-center justify-center p-12">
      <div class="font-label text-[11px] uppercase tracking-[0.18em] text-mute">Caricamento…</div>
    </div>

    <div v-else class="flex flex-col gap-[3px] px-2 pt-4">

      <!-- intestazione -->
      <div class="flex items-center justify-between pb-6">
        <h1 class="font-display text-[32px] leading-none">Saldo</h1>
        <button type="button" aria-label="Indietro" class="h-11 w-11 rounded-full bg-card flex items-center justify-center" @click="router.push('/altro')">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
        </button>
      </div>

      <p v-if="members.length !== 2" class="bg-card rounded-[28px] p-5 text-[14px] text-mute">
        Il regolamento è disponibile per household da due persone.
      </p>

      <template v-else>

        <!-- saldo attuale -->
        <section class="bg-card rounded-[28px] p-5">
          <div class="font-label text-[13px] uppercase tracking-[0.04em]">Saldo attuale</div>
          <template v-if="debito">
            <div class="font-display text-[52px] leading-none mt-5 whitespace-nowrap">€{{ f2(debito.importo) }}</div>
            <p class="mt-4 text-[14px]">{{ debito.da }} deve a {{ debito.a }}</p>
          </template>
          <template v-else>
            <div class="font-display text-[44px] leading-none mt-5">Siete pari</div>
          </template>
        </section>

        <!-- registra pagamento -->
        <section class="bg-card rounded-[28px] p-5">
          <div class="font-label text-[13px] uppercase tracking-[0.04em] mb-3">Chi ha pagato</div>
          <div class="flex gap-2">
            <button v-for="m in members" :key="m.user_id" type="button"
              :class="daUser === m.user_id ? 'bg-giallo text-black' : 'bg-paper text-ink'"
              class="rounded-full py-3 text-[14px] flex-1 truncate px-3" @click="daUser = m.user_id">{{ m.display_name }}</button>
          </div>
          <p class="text-mute text-[13px] mt-3">A {{ nomeAltro }}</p>
        </section>

        <section class="bg-card rounded-[28px] p-5">
          <label for="sd-importo" class="font-label text-[13px] uppercase tracking-[0.04em] block mb-3">Importo</label>
          <input id="sd-importo" v-model="importo" type="text" inputmode="decimal" placeholder="0,00"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
        </section>

        <section class="bg-card rounded-[28px] p-5">
          <label for="sd-data" class="font-label text-[13px] uppercase tracking-[0.04em] block mb-3">Data</label>
          <input id="sd-data" v-model="data" type="date"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink outline-none border border-transparent focus:border-ink" />
        </section>

        <section class="bg-card rounded-[28px] p-5">
          <label for="sd-nota" class="font-label text-[13px] uppercase tracking-[0.04em] block mb-3">Nota (facoltativa)</label>
          <input id="sd-nota" v-model="nota" type="text" placeholder="es. bonifico"
            class="w-full bg-paper rounded-2xl px-4 py-3.5 text-ink placeholder:text-mute outline-none border border-transparent focus:border-ink" />
        </section>

        <p v-if="errore" class="text-[14px] flex items-center gap-2 px-3 py-3">
          <span class="h-2 w-2 rounded-full bg-over shrink-0" />{{ errore }}
        </p>

        <button type="button" :disabled="salvando"
          class="mt-3 mb-3 h-14 rounded-full bg-ink text-paper text-[14px] uppercase tracking-[0.08em] disabled:opacity-40"
          @click="registra">
          {{ salvando ? 'Salvataggio…' : 'Registra pagamento' }}
        </button>

        <!-- storico -->
        <section class="bg-card rounded-[28px] px-5 pt-5 pb-2">
          <div class="font-label text-[13px] uppercase tracking-[0.04em]">Storico regolamenti</div>
          <p v-if="regolamenti.length === 0" class="py-6 text-center text-[14px] text-mute">Nessun pagamento registrato</p>
          <div v-for="(r, i) in regolamenti" :key="r.id" class="flex items-center gap-3 py-3.5"
            :class="i < regolamenti.length - 1 ? 'border-b border-line' : ''">
            <div class="flex-1 min-w-0">
              <div class="truncate">{{ nome(r.da_user) }} → {{ nome(r.a_user) }}</div>
              <div class="text-mute text-[13px] truncate">{{ formatData(r.data) }}<template v-if="r.nota"> · {{ r.nota }}</template></div>
            </div>
            <div class="font-display text-[20px] shrink-0 whitespace-nowrap">€{{ f2(Number(r.importo)) }}</div>
            <button type="button" class="h-9 w-9 rounded-full bg-paper flex items-center justify-center shrink-0"
              aria-label="Elimina pagamento" @click="elimina(r.id)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
            </button>
          </div>
        </section>
      </template>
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
// data locale (toISOString dà la data UTC: tra mezzanotte e le 2 in Italia risultava ieri)
const data = ref(new Date().toLocaleDateString('sv-SE'))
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

// tutte le spese non archiviate (condivise + private pagate per altri), a blocchi:
// Supabase restituisce al massimo 1000 righe per richiesta
async function leggiSpese(hid: string): Promise<any[]> {
  const righe: any[] = []
  const PAGINA = 1000
  for (let da = 0; ; da += PAGINA) {
    const { data: blocco, error } = await (supabase as any).from('spese')
      .select('id, data, importo, categoria_id, ambito, pagatore_tipo, chi_paga, spesa_per')
      .eq('household_id', hid)
      .order('data', { ascending: false }).order('id')
      .range(da, da + PAGINA - 1)
    if (error) { errore.value = error.message; break }
    if (!blocco) break
    righe.push(...blocco)
    if (blocco.length < PAGINA) break
  }
  return righe
}

async function carica() {
  if (!household.value) return
  const hid = household.value.id

  const s = await leggiSpese(hid)

  const { data: r } = await (supabase as any).from('regolamenti').select('*')
    .eq('household_id', hid).order('data', { ascending: false }).order('created_at', { ascending: false })
  regolamenti.value = r || []

  totals.value = await calcola(s, members.value, hid)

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
