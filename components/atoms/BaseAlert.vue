<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  variant?: 'info' | 'success' | 'warning' | 'error' | 'empty'
  title?: string
  dismissible?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'info',
  title: undefined,
  dismissible: false
})

const emit = defineEmits<{
  dismiss: []
}>()

const variantClasses: Record<NonNullable<Props['variant']>, string> = {
  info: 'bg-[#172554]/60 border-[#1e40af] text-[#dbeafe]',
  success: 'bg-[#14532d]/60 border-[#166534] text-[#dcfce7]',
  warning: 'bg-[#451a03]/70 border-[#92400e] text-[#fef3c7]',
  error: 'bg-[#450a0a]/80 border-[#991b1b] text-[#fee2e2]',
  empty: 'bg-[var(--color-alert-empty-bg)] border-[var(--color-alert-empty-border)] text-[var(--color-alert-empty-text)]'
}

const alertClasses = computed(() => [
  'flex items-start justify-between gap-3 rounded-sm border px-4 py-3 text-sm',
  variantClasses[props.variant]
])
</script>

<template>
  <div :class="alertClasses" role="alert">
    <div class="min-w-0 flex-1">
      <p v-if="props.title" class="font-semibold mb-0.5">
        {{ props.title }}
      </p>
      <div><slot /></div>
    </div>
    <button
      v-if="props.dismissible"
      type="button"
      class="shrink-0 opacity-75 hover:opacity-100 focus:outline-none"
      aria-label="Kapat"
      @click="emit('dismiss')"
    >
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    </button>
  </div>
</template>
