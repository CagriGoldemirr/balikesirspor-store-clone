<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue?: string
  id?: string
  name?: string
  placeholder?: string
  rows?: number
  disabled?: boolean
  readonly?: boolean
  error?: boolean
  maxlength?: number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  id: undefined,
  name: undefined,
  placeholder: '',
  rows: 4,
  disabled: false,
  readonly: false,
  error: false,
  maxlength: undefined
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: [event: FocusEvent]
}>()

const textareaClasses = computed(() => [
  'w-full rounded-sm bg-[var(--color-surface-input)] px-3 py-2 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] border transition-colors resize-y focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed',
  props.error
    ? 'border-[#ef4444] focus:border-[#ef4444]'
    : 'border-[var(--color-border-subtle)] focus:border-[var(--color-text-secondary)]'
])

function onInput(event: Event): void {
  if (event.target instanceof HTMLTextAreaElement) {
    emit('update:modelValue', event.target.value)
  }
}
</script>

<template>
  <textarea
    :id="props.id"
    :name="props.name"
    :value="props.modelValue"
    :placeholder="props.placeholder"
    :rows="props.rows"
    :disabled="props.disabled"
    :readonly="props.readonly"
    :maxlength="props.maxlength"
    :class="textareaClasses"
    @input="onInput"
    @blur="emit('blur', $event)"
  />
</template>
