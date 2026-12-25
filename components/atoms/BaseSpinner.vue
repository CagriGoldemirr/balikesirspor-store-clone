<script setup lang="ts">
interface Props {
  size?: 'sm' | 'md' | 'lg'
  color?: 'primary' | 'white' | 'muted'
  label?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  color: 'primary',
  label: 'Yükleniyor...'
})

const sizeClasses: Record<NonNullable<Props['size']>, string> = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-9 w-9'
}

const colorClasses: Record<NonNullable<Props['color']>, string> = {
  primary: 'text-[var(--color-brand-primary)]',
  white: 'text-white',
  muted: 'text-[var(--color-text-secondary)]'
}
</script>

<template>
  <span role="status" class="inline-flex items-center justify-center">
    <svg
      :class="['animate-spin', sizeClasses[props.size], colorClasses[props.color]]"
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
    <span class="sr-only">{{ props.label }}</span>
  </span>
</template>
