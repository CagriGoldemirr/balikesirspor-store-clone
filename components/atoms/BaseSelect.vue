<script setup lang="ts">
import { computed } from 'vue'

interface SelectOption {
  value: string | number
  label: string
  disabled?: boolean
}

interface Props {
  modelValue?: string | number
  options: SelectOption[]
  id?: string
  name?: string
  placeholder?: string
  disabled?: boolean
  error?: boolean
  size?: 'sm' | 'md'
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  id: undefined,
  name: undefined,
  placeholder: undefined,
  disabled: false,
  error: false,
  size: 'md'
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const selectClasses = computed(() => [
  'w-full appearance-none rounded-sm bg-[var(--color-surface-input)] pr-8 text-[var(--color-text-primary)] border transition-colors cursor-pointer focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed',
  props.size === 'sm' ? 'h-8 pl-2.5 text-xs' : 'h-10 pl-3 text-sm',
  props.error
    ? 'border-[#ef4444] focus:border-[#ef4444]'
    : 'border-[var(--color-border-subtle)] focus:border-[var(--color-text-secondary)]'
])

function onChange(event: Event): void {
  if (event.target instanceof HTMLSelectElement) {
    emit('update:modelValue', event.target.value)
  }
}
</script>

<template>
  <div class="relative w-full">
    <select
      :id="props.id"
      :name="props.name"
      :value="props.modelValue"
      :disabled="props.disabled"
      :class="selectClasses"
      @change="onChange"
    >
      <option v-if="props.placeholder" value="" disabled>
        {{ props.placeholder }}
      </option>
      <option
        v-for="option in props.options"
        :key="String(option.value)"
        :value="option.value"
        :disabled="option.disabled"
        class="bg-[var(--color-surface-input)] text-[var(--color-text-primary)]"
      >
        {{ option.label }}
      </option>
    </select>
    <svg
      class="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-secondary)]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  </div>
</template>
