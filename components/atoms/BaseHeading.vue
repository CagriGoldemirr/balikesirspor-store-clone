<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  level?: 1 | 2 | 3 | 4 | 5 | 6
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  uppercase?: boolean
  tone?: 'primary' | 'secondary' | 'brand'
}

const props = withDefaults(defineProps<Props>(), {
  level: 2,
  size: 'lg',
  uppercase: false,
  tone: 'primary'
})

const TAG_MAP = {
  1: 'h1',
  2: 'h2',
  3: 'h3',
  4: 'h4',
  5: 'h5',
  6: 'h6'
} as const

const sizeClasses: Record<NonNullable<Props['size']>, string> = {
  xs: 'text-xs font-semibold',
  sm: 'text-sm font-semibold',
  md: 'text-base font-semibold',
  lg: 'text-xl font-bold',
  xl: 'text-2xl font-bold tracking-tight',
  '2xl': 'text-3xl font-bold tracking-tight'
}

const toneClasses: Record<NonNullable<Props['tone']>, string> = {
  primary: 'text-[var(--color-text-primary)]',
  secondary: 'text-[var(--color-text-secondary)]',
  brand: 'text-[var(--color-brand-primary-text)]'
}

const tag = computed(() => TAG_MAP[props.level])
const headingClasses = computed(() => [
  sizeClasses[props.size],
  toneClasses[props.tone],
  props.uppercase ? 'uppercase tracking-wide' : ''
])
</script>

<template>
  <component :is="tag" :class="headingClasses">
    <slot />
  </component>
</template>
