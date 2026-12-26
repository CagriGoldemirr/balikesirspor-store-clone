<script setup lang="ts">
interface Props {
  active?: boolean
  removable?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  active: false,
  removable: false,
  disabled: false
})

const emit = defineEmits<{
  click: []
  remove: []
}>()
</script>

<template>
  <span
    :class="[
      'inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs transition-colors',
      props.active
        ? 'border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)]/20 text-white'
        : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-input)] text-[var(--color-text-secondary)]',
      props.disabled ? 'opacity-50 cursor-not-allowed' : ''
    ]"
  >
    <button
      v-if="!props.removable"
      type="button"
      :disabled="props.disabled"
      class="cursor-pointer disabled:cursor-not-allowed focus:outline-none"
      @click="emit('click')"
    >
      <slot />
    </button>
    <template v-else>
      <span><slot /></span>
      <button
        type="button"
        :disabled="props.disabled"
        class="ml-0.5 inline-flex items-center justify-center rounded-sm text-[var(--color-text-secondary)] hover:text-[#111827] focus:outline-none disabled:cursor-not-allowed"
        aria-label="Kaldır"
        @click.stop="emit('remove')"
      >
        <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </template>
  </span>
</template>
