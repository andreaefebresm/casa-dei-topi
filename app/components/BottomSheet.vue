<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-50 flex items-end justify-center bg-black/40" @click.self="$emit('close')">
      <div role="dialog" aria-modal="true" :aria-label="title"
        class="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-t-2xl bg-surface p-5 shadow-float"
        style="padding-bottom: max(20px, env(safe-area-inset-bottom))">
        <div class="flex items-center justify-between mb-4">
          <h2 class="font-display text-[20px] font-semibold">{{ title }}</h2>
          <button type="button" aria-label="Chiudi"
            class="h-10 w-10 rounded-full bg-surface-muted flex items-center justify-center" @click="$emit('close')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
const props = defineProps<{ open: boolean; title: string }>()
const emit = defineEmits<{ (e: 'close'): void }>()

function esc(ev: KeyboardEvent) {
  if (ev.key === 'Escape' && props.open) emit('close')
}
onMounted(() => window.addEventListener('keydown', esc))
onBeforeUnmount(() => window.removeEventListener('keydown', esc))
</script>