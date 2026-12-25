<script setup lang="ts">
import { computed } from 'vue'
import { formatPrice } from '~/utils/format'

interface Props {
  amount: number
  size?: 'sm' | 'md' | 'lg'
  strikethrough?: boolean
  emphasis?: 'default' | 'primary' | 'muted'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  strikethrough: false,
  emphasis: 'default'
})

const sizeClasses: Record<NonNullable<Props['size']>, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-xl'
}

const emphasisClasses: Record<NonNullable<Props['emphasis']>, string> = {
  default: 'text-[var(--color-text-primary)] font-semibold',
  primary: 'text-[var(--color-brand-primary-text)] font-bold',
  muted: 'text-[var(--color-text-muted)] font-normal'
}

const priceClasses = computed(() => [
  'inline-block tabular-nums whitespace-nowrap',
  sizeClasses[props.size],
  emphasisClasses[props.emphasis],
  props.strikethrough ? 'line-through' : ''
])
</script>

<template>
  <span :class="priceClasses">
    {{ formatPrice(props.amount) }}
  </span>
</template>
