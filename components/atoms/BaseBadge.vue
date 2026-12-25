<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  variant?: 'primary' | 'local' | 'success' | 'warning' | 'danger' | 'neutral'
  size?: 'xs' | 'sm' | 'md'
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'sm'
})

const variantClasses: Record<NonNullable<Props['variant']>, string> = {
  primary: 'bg-[var(--color-brand-primary)] text-white border border-transparent',
  local: 'bg-white text-[var(--color-brand-primary)] border border-[var(--color-brand-primary)] font-bold tracking-tight',
  success: 'bg-[#14532d] text-[#dcfce7] border border-[#166534]',
  warning: 'bg-[var(--color-alert-empty-bg)] text-[var(--color-alert-empty-text)] border border-[var(--color-alert-empty-border)]',
  danger: 'bg-[#7f1d1d] text-[#fee2e2] border border-[#991b1b]',
  neutral: 'bg-[var(--color-surface-button-muted)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)]'
}

const sizeClasses: Record<NonNullable<Props['size']>, string> = {
  xs: 'px-1.5 py-0.5 text-[10px] leading-none',
  sm: 'px-2 py-0.5 text-[11px] leading-tight',
  md: 'px-2.5 py-1 text-xs leading-tight'
}

const badgeClasses = computed(() => [
  'inline-flex items-center gap-1 rounded-[2px] font-semibold uppercase whitespace-nowrap',
  variantClasses[props.variant],
  sizeClasses[props.size]
])
</script>

<template>
  <span :class="badgeClasses">
    <slot />
  </span>
</template>
