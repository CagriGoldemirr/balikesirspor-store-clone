<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  variant?: 'rect' | 'circle' | 'text'
  width?: string
  height?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'rect',
  width: '100%',
  height: '1rem'
})

const classes = computed(() => [
  'block animate-pulse bg-[#262626]',
  props.variant === 'circle' ? 'rounded-full' : props.variant === 'text' ? 'rounded' : 'rounded-sm'
])
</script>

<template>
  <span
    :class="classes"
    :style="{ width: props.width, height: props.height }"
    aria-hidden="true"
  />
</template>
