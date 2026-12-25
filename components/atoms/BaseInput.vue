<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue?: string | number
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'number' | 'url'
  id?: string
  name?: string
  placeholder?: string
  autocomplete?: string
  disabled?: boolean
  readonly?: boolean
  error?: boolean
  min?: number | string
  max?: number | string
  step?: number | string
  size?: 'sm' | 'md'
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  type: 'text',
  id: undefined,
  name: undefined,
  placeholder: '',
  autocomplete: undefined,
  disabled: false,
  readonly: false,
  error: false,
  min: undefined,
  max: undefined,
  step: undefined,
  size: 'md'
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  keydown: [event: KeyboardEvent]
}>()

const inputClasses = computed(() => [
  'w-full rounded-sm bg-[var(--color-surface-input)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] border transition-colors focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed',
  props.size === 'sm' ? 'h-8 px-2.5 text-xs' : 'h-10 px-3 text-sm',
  props.error
    ? 'border-[#ef4444] focus:border-[#ef4444]'
    : 'border-[var(--color-border-subtle)] focus:border-[var(--color-text-secondary)]'
])

function onInput(event: Event): void {
  if (event.target instanceof HTMLInputElement) {
    emit('update:modelValue', event.target.value)
  }
}
</script>

<template>
  <input
    :id="props.id"
    :name="props.name"
    :type="props.type"
    :value="props.modelValue"
    :placeholder="props.placeholder"
    :autocomplete="props.autocomplete"
    :disabled="props.disabled"
    :readonly="props.readonly"
    :min="props.min"
    :max="props.max"
    :step="props.step"
    :class="inputClasses"
    @input="onInput"
    @focus="emit('focus', $event)"
    @blur="emit('blur', $event)"
    @keydown="emit('keydown', $event)"
  >
</template>
