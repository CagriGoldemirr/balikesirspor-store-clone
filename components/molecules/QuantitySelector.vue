<script setup lang="ts">
interface Props {
  modelValue: number
  min?: number
  max?: number
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  min: 1,
  max: 99,
  disabled: false
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

function decrease(): void {
  if (!props.disabled && props.modelValue > props.min) {
    emit('update:modelValue', props.modelValue - 1)
  }
}

function increase(): void {
  if (!props.disabled && props.modelValue < props.max) {
    emit('update:modelValue', props.modelValue + 1)
  }
}
</script>

<template>
  <div class="inline-flex items-center rounded-sm border border-[var(--color-border-subtle)] bg-[var(--color-surface-input)]">
    <button
      type="button"
      :disabled="props.disabled || props.modelValue <= props.min"
      aria-label="Adet azalt"
      class="flex h-9 w-9 items-center justify-center text-[var(--color-text-secondary)] hover:text-[#111827] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      @click="decrease"
    >
      <AtomsBaseIcon name="minus" :size="14" />
    </button>
    <span class="min-w-[2.5rem] text-center text-sm font-semibold tabular-nums text-[var(--color-text-primary)] select-none">
      {{ props.modelValue }}
    </span>
    <button
      type="button"
      :disabled="props.disabled || props.modelValue >= props.max"
      aria-label="Adet artır"
      class="flex h-9 w-9 items-center justify-center text-[var(--color-text-secondary)] hover:text-[#111827] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      @click="increase"
    >
      <AtomsBaseIcon name="plus" :size="14" />
    </button>
  </div>
</template>
