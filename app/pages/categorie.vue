<template>
  <div class="min-h-screen app-bg text-fg font-sans pb-40">
    <div class="flex flex-col gap-3 px-3 pt-4">
      <AppHeader title="Categorie" indietro="/impostazioni" :avatar="false" :count="lista.length" />

      <div class="schede" role="group" aria-label="Tipo">
        <button type="button" class="scheda" :aria-pressed="tipo === 'spesa'" @click="tipo = 'spesa'">Spese</button>
        <button type="button" class="scheda" :aria-pressed="tipo === 'guadagno'" @click="tipo = 'guadagno'">Entrate</button>
      </div>

      <p class="text-[14px] text-fg-muted px-1">Sono le stesse per tutti e due: se ne cambi una, cambia anche per {{ altroNome }}.</p>
      <p v-if="!aggiornata" class="card p-5 text-[14px]">
        Per unire, eliminare e scrivere gli esempi serve l'aggiornamento del database
        (<code>20261221_categorie.sql</code>). Nomi, icone e spese fisse si cambiano già.
      </p>

      <div v-if="loading" class="p-12 text-center font-label text-[11px] uppercase tracking-[0.18em] text-fg-muted">Caricamento…</div>

      <section v-else class="card px-5 py-1">
        <button v-for="c in lista" :key="c.id" type="button"
          class="w-full flex items-center gap-3 py-3.5 text-left border-b border-border last:border-b-0"
          :class="c.is_hidden ? 'opacity-50' : ''" @click="apri(c)">
          <IconaCategoria :nome="c.name" :emoji="c.icon" :entrata="tipo === 'guadagno'" :size="40" />
          <span class="flex-1 min-w-0">
            <span class="block truncate">{{ c.name }}</span>
            <span v-if="c.descrizione" class="block text-[13px] text-fg-muted truncate">{{ c.descrizione }}</span>
          </span>
          <span class="flex flex-col items-end gap-1 shrink-0">
            <span v-if="ruoloCategoria(c)" class="tag bg-acc-sand">{{ RUOLI[ruoloCategoria(c)!].nome }}</span>
            <span v-if="c.fissa" class="tag bg-acc-lime">fissa</span>
            <span v-if="c.is_hidden" class="tag bg-surface-muted">nascosta</span>
          </span>
        </button>
      </section>

      <button type="button" class="btn-primary w-full" @click="apri(null)">Nuova categoria</button>
    </div>

    <BottomSheet :open="aperta" :title="sel ? sel.name : 'Nuova categoria'" @close="chiudi">
      <div class="flex flex-col gap-4">
        <div class="flex items-center gap-3">
          <IconaCategoria :nome="f.nome" :emoji="f.icona" :entrata="tipo === 'guadagno'" :size="56" />
          <input v-model="f.nome" type="text" aria-label="Nome" placeholder="Nome" class="field flex-1" maxlength="40" />
        </div>

        <div v-if="aggiornata">
          <label for="cat-esempi" class="text-fg-muted text-[13px] block mb-2">Cosa ci va (si vede in Aggiungi)</label>
          <input id="cat-esempi" v-model="f.descrizione" type="text" placeholder="es. bar, ristoranti, aperitivi" class="field" maxlength="80" />
        </div>

        <div>
          <div class="text-fg-muted text-[13px] mb-2">Icona</div>
          <div class="grid grid-cols-6 gap-2">
            <button v-for="p in iconeVisibili" :key="p.chiave" type="button" :aria-label="p.nome"
              :aria-pressed="iconaScelta === p.chiave"
              class="rounded-[14px] p-1 flex items-center justify-center"
              :class="iconaScelta === p.chiave ? 'ring-2 ring-fg' : ''" @click="f.icona = `p:${p.chiave}`; iconaToccata = true">
              <IconaCategoria :emoji="`p:${p.chiave}`" :size="40" />
            </button>
          </div>
          <button v-if="!tutteIcone" type="button" class="btn-secondary h-12 w-full mt-3" @click="tutteIcone = true">Tutte le icone ({{ PITTOGRAMMI.length }})</button>
        </div>

        <label v-if="tipo === 'spesa'" class="flex items-center justify-between gap-3 cursor-pointer">
          <span class="flex flex-col">
            <span>Spesa fissa</span>
            <span class="text-[13px] text-fg-muted">Ogni mese, più o meno uguale: l'app la tiene da parte nel Disponibile</span>
          </span>
          <input v-model="f.fissa" type="checkbox" class="h-6 w-6 shrink-0 accent-[rgb(var(--primary))]" />
        </label>

        <label v-if="tipo === 'spesa' && conNecessaria" class="flex items-center justify-between gap-3 cursor-pointer">
          <span class="flex flex-col">
            <span>Necessaria</span>
            <span class="text-[13px] text-fg-muted">Non si può evitare: in Andamento sta separata da quelle a scelta</span>
          </span>
          <input v-model="f.necessaria" type="checkbox" class="h-6 w-6 shrink-0 accent-[rgb(var(--primary))]" />
        </label>

        <div v-if="aggiornata && ruoliPossibili.length">
          <label for="cat-ruolo" class="text-fg-muted text-[13px] block mb-2">Serve ai calcoli come</label>
          <select id="cat-ruolo" v-model="f.ruolo" class="field">
            <option :value="null">Niente di speciale</option>
            <option v-for="r in ruoliPossibili" :key="r" :value="r">{{ RUOLI[r].nome }}</option>
          </select>
          <p v-if="f.ruolo" class="text-[13px] text-fg-muted mt-2">{{ RUOLI[f.ruolo].spiega }}</p>
        </div>

        <label v-if="sel && !f.ruolo" class="flex items-center justify-between gap-3 cursor-pointer">
          <span class="flex flex-col">
            <span>Nascondi</span>
            <span class="text-[13px] text-fg-muted">Non compare più in Aggiungi; i movimenti restano</span>
          </span>
          <input v-model="f.nascosta" type="checkbox" class="h-6 w-6 shrink-0 accent-[rgb(var(--primary))]" />
        </label>

        <p v-if="errore" class="text-[14px] flex items-center gap-2"><span class="h-2 w-2 rounded-full bg-danger shrink-0" />{{ errore }}</p>
        <button type="button" :disabled="salvando" class="btn-primary h-14 w-full disabled:opacity-40" @click="salva">
          {{ salvando ? 'Salvo…' : sel ? 'Salva' : 'Crea' }}
        </button>

        <!-- unisci ed elimina -->
        <div v-if="sel && aggiornata && !ruoloCategoria(sel)" class="border-t border-border pt-4 flex flex-col gap-3">
          <template v-if="(conteggi[sel.id] ?? 0) > 0">
            <div class="text-[14px]">
              Ha {{ conteggi[sel.id] }} {{ conteggi[sel.id] === 1 ? 'movimento' : 'movimenti' }}. Per toglierla, uniscila a un'altra:
            </div>
            <select v-model="destinazione" aria-label="Unisci a" class="field">
              <option value="">Scegli dove spostarli</option>
              <option v-for="c in altre" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
            <template v-if="destinazione">
              <p class="text-[13px] text-fg-muted">
                Sposto {{ conteggi[sel.id] }} {{ conteggi[sel.id] === 1 ? 'movimento' : 'movimenti' }} (anche le ricorrenti) in
                {{ nomeDi(destinazione) }} ed elimino {{ sel.name }}. Seguiranno la divisione di {{ nomeDi(destinazione) }}. Non si annulla.
              </p>
              <button type="button" :disabled="salvando" class="btn-secondary h-12 w-full" @click="unisci">Unisci in {{ nomeDi(destinazione) }}</button>
            </template>
          </template>
          <template v-else>
            <button v-if="!confermaElimina" type="button" class="btn-secondary h-12 w-full" @click="confermaElimina = true">Elimina</button>
            <div v-else class="flex gap-2">
              <button type="button" class="btn-secondary h-12 flex-1" @click="confermaElimina = false">Annulla</button>
              <button type="button" :disabled="salvando" class="btn-primary h-12 flex-1" @click="elimina">Elimina {{ sel.name }}</button>
            </div>
          </template>
        </div>
        <p v-else-if="sel && ruoloCategoria(sel)" class="text-[13px] text-fg-muted border-t border-border pt-4">
          Serve ai calcoli ({{ RUOLI[ruoloCategoria(sel)!].nome }}): si può rinominare, ma non eliminare o unire.
        </p>
      </div>
    </BottomSheet>
  </div>
</template>

<script setup lang="ts">
import type { Ruolo } from '~/utils/ruoliCategorie'
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient() as any
const { household, members, loadHousehold } = useHousehold()

const loading = ref(true)
const categorie = ref<any[]>([])
const conteggi = ref<Record<string, number>>({})
const tipo = ref<'spesa' | 'guadagno'>('spesa')
const mioId = ref('')
const altroNome = computed(() => members.value.find((m: any) => m.user_id !== mioId.value)?.display_name || 'l\'altra persona')

// la migrazione è stata eseguita se le righe hanno la colonna ruolo
const aggiornata = computed(() => categorie.value.length > 0 && 'ruolo' in categorie.value[0])

const lista = computed(() => categorie.value
  .filter(c => c.type === tipo.value)
  .sort((a, b) => Number(!!a.is_hidden) - Number(!!b.is_hidden) || a.name.localeCompare(b.name, 'it')))

// ---------- foglio ----------
const aperta = ref(false)
const sel = ref<any>(null)
const f = reactive({ nome: '', descrizione: '', icona: '', fissa: false, necessaria: false, nascosta: false, ruolo: null as Ruolo | null })
// la colonna arriva con la migrazione del 22/12
const conNecessaria = computed(() => categorie.value.some(c => 'necessaria' in c))
const errore = ref('')
const salvando = ref(false)
const destinazione = ref('')
const confermaElimina = ref(false)
const iconaToccata = ref(false)
// per una categoria nuova l'icona si propone dal nome, finché non ne scegli una
watch(() => f.nome, n => {
  if (!sel.value && !iconaToccata.value) f.icona = `p:${chiavePittogramma(n, null, tipo.value === 'guadagno')}`
})

const iconaScelta = computed(() => chiavePittogramma(f.nome, f.icona, tipo.value === 'guadagno'))
// all'inizio solo le più comuni, più l'ultima presa dal resto della lista
const tutteIcone = ref(false)
const comuni = PITTOGRAMMI.slice(0, PITTOGRAMMI_COMUNI)
const nonComune = ref<(typeof PITTOGRAMMI)[number] | null>(null)
const iconeVisibili = computed(() => {
  if (tutteIcone.value) return PITTOGRAMMI
  return nonComune.value ? [nonComune.value, ...comuni.slice(0, -1)] : comuni
})
function tieniVisibile() {
  if (comuni.some(p => p.chiave === iconaScelta.value)) return
  nonComune.value = PITTOGRAMMI.find(p => p.chiave === iconaScelta.value) ?? null
}
watch(iconaScelta, tieniVisibile)
const altre = computed(() => lista.value.filter(c => c.id !== sel.value?.id))
const nomeDi = (id: string) => categorie.value.find(c => c.id === id)?.name || ''

// i ruoli che questa categoria può prendere: quelli del suo tipo non già presi da un'altra
const ruoliPossibili = computed<Ruolo[]>(() => {
  const delTipo: Ruolo[] = tipo.value === 'spesa' ? ['tasse', 'spese_lavoro', 'risparmio'] : ['entrata_lavoro']
  const presi = new Set(categorie.value.filter(c => c.id !== sel.value?.id && c.ruolo).map(c => c.ruolo))
  return delTipo.filter(r => !presi.has(r))
})

function apri(c: any) {
  sel.value = c
  errore.value = ''
  destinazione.value = ''
  confermaElimina.value = false
  iconaToccata.value = false
  tutteIcone.value = false
  f.nome = c?.name ?? ''
  f.descrizione = c?.descrizione ?? ''
  // se l'icona è ancora indovinata dal nome, la scelta parte da quella
  f.icona = c?.icon?.startsWith('p:') ? c.icon : (c ? `p:${chiavePittogramma(c.name, c.icon, c.type === 'guadagno')}` : 'p:anello')
  f.fissa = !!c?.fissa
  f.necessaria = categoriaNecessaria(c)
  f.nascosta = !!c?.is_hidden
  f.ruolo = c?.ruolo ?? null
  nonComune.value = null
  tieniVisibile()
  aperta.value = true
}
function chiudi() { aperta.value = false }

async function salva() {
  errore.value = ''
  const nome = f.nome.trim()
  if (!nome) { errore.value = 'Scrivi un nome'; return }
  if (categorie.value.some(c => c.id !== sel.value?.id && c.type === tipo.value && c.name.trim().toLowerCase() === nome.toLowerCase())) {
    errore.value = 'C\'è già una categoria con questo nome'; return
  }
  const campi: Record<string, any> = { name: nome, icon: f.icona }
  if (tipo.value === 'spesa') campi.fissa = f.fissa
  if (tipo.value === 'spesa' && conNecessaria.value) campi.necessaria = f.necessaria
  if (aggiornata.value) {
    campi.descrizione = f.descrizione.trim() || null
    campi.ruolo = f.ruolo
  }
  salvando.value = true
  let res
  if (sel.value) {
    campi.is_hidden = f.ruolo ? false : f.nascosta
    res = await supabase.from('categories').update(campi).eq('id', sel.value.id).select('*')
  } else {
    res = await supabase.from('categories').insert({ ...campi, household_id: household.value.id, type: tipo.value, is_hidden: false }).select('*')
  }
  salvando.value = false
  if (res.error) { errore.value = res.error.message; return }
  if (!res.data?.length) { errore.value = 'Non sono riuscita a salvare: manca il permesso di modificare le categorie.'; return }
  const riga = res.data[0]
  const i = categorie.value.findIndex(c => c.id === riga.id)
  if (i >= 0) categorie.value[i] = riga
  else { categorie.value.push(riga); conteggi.value[riga.id] = 0 }
  chiudi()
}

async function unisci() {
  if (!sel.value || !destinazione.value) return
  salvando.value = true
  errore.value = ''
  const { error } = await supabase.rpc('unisci_categoria', { p_da: sel.value.id, p_a: destinazione.value })
  salvando.value = false
  if (error) { errore.value = error.message; return }
  chiudi()
  await carica()
}

async function elimina() {
  if (!sel.value) return
  salvando.value = true
  errore.value = ''
  const { error } = await supabase.rpc('elimina_categoria', { p_id: sel.value.id })
  salvando.value = false
  if (error) { errore.value = error.message; return }
  categorie.value = categorie.value.filter(c => c.id !== sel.value.id)
  chiudi()
}

async function carica() {
  const hid = household.value?.id
  if (!hid) return
  const { data } = await supabase.from('categories').select('*').eq('household_id', hid)
  categorie.value = data || []
  const { data: n, error } = await supabase.rpc('conta_movimenti_categorie', { p_household: hid })
  conteggi.value = error ? {} : Object.fromEntries((n || []).map((r: any) => [r.categoria_id, Number(r.n)]))
}

onMounted(async () => {
  await loadHousehold()
  const { data: { session } } = await supabase.auth.getSession()
  mioId.value = session?.user?.id || ''
  await carica()
  loading.value = false
})
</script>
