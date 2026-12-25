<script setup lang="ts">
import { computed, ref, watch } from 'vue'

interface Props {
  name: string
  src?: string
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  src: undefined,
  size: 'md'
})

const imgFailed = ref(false)

watch(
  () => props.src,
  () => {
    imgFailed.value = false
  }
)

const sizeClasses: Record<NonNullable<Props['size']>, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg'
}

const initials = computed(() => {
  const parts = props.name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) {
    return 'BS'
  }
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''
  return (first + last).toLocaleUpperCase('tr-TR')
})

const showImage = computed(() => Boolean(props.src) && !imgFailed.value)
</script>

<template>
  <span
    :class="[
      'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-brand-primary)] font-semibold text-white select-none',
      sizeClasses[props.size]
    ]"
    :title="props.name"
  >
    <img
      v-if="showImage"
      :src="props.src"
      :alt="props.name"
      class="h-full w-full object-cover"
      @error="imgFailed = true"
    >
    <span v-else>{{ initials }}</span>
  </span>
</template>
