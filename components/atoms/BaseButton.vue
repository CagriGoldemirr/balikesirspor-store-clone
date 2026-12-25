<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'white'
  size?: 'sm' | 'md' | 'lg'
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
  block?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  type: 'button',
  disabled: false,
  loading: false,
  block: false
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const variantClasses: Record<NonNullable<Props['variant']>, string> = {
  primary:
    'bg-[var(--color-brand-primary)] text-white border border-transparent hover:bg-[var(--color-brand-primary-dark)] focus-visible:ring-[var(--color-brand-primary)]',
  secondary:
    'bg-[var(--color-surface-button-muted)] text-[var(--color-text-primary)] border border-[var(--color-border-subtle)] hover:bg-[#333333] focus-visible:ring-[#555555]',
  outline:
    'bg-transparent text-[var(--color-text-primary)] border border-[var(--color-border-subtle)] hover:border-[var(--color-text-secondary)] hover:bg-[#1f1f1f] focus-visible:ring-[#555555]',
  ghost:
    'bg-transparent text-[var(--color-text-primary)] border border-transparent hover:bg-[#222222] focus-visible:ring-[#555555]',
  danger:
    'bg-[#7f1d1d] text-white border border-[#991b1b] hover:bg-[#991b1b] focus-visible:ring-[#ef4444]',
  white:
    'bg-white text-[#141414] border border-white hover:bg-[#e5e5e5] focus-visible:ring-white'
}

const sizeClasses: Record<NonNullable<Props['size']>, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2.5'
}

const buttonClasses = computed(() => [
  'inline-flex items-center justify-center rounded-sm font-medium transition-colors duration-150 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--color-surface-page)] disabled:opacity-50 disabled:cursor-not-allowed',
  variantClasses[props.variant],
  sizeClasses[props.size],
  props.block ? 'w-full' : ''
])

function handleClick(event: MouseEvent): void {
  if (props.disabled || props.loading) {
    event.preventDefault()
    return
  }
  emit('click', event)
}
</script>

<template>
  <button
    :type="props.type"
    :disabled="props.disabled || props.loading"
    :class="buttonClasses"
    @click="handleClick"
  >
    <svg
      v-if="props.loading"
      class="h-4 w-4 animate-spin shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        class="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        stroke-width="3"
      />
      <path
        class="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8v3a5 5 0 0 0-5 5H4z"
      />
    </svg>
    <slot />
  </button>
</template>
