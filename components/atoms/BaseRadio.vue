<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue: string | number
  value: string | number
  label?: string
  id?: string
  name: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
  id: undefined,
  disabled: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
}>()

const isChecked = computed(() => props.modelValue === props.value)

function onChange(): void {
  if (!props.disabled) {
    emit('update:modelValue', props.value)
  }
}
</script>

<template>
  <label
    :class="[
      'inline-flex items-center gap-2.5 select-none text-sm',
      props.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
    ]"
  >
    <input
      :id="props.id"
      :name="props.name"
      type="radio"
      :value="props.value"
      :checked="isChecked"
      :disabled="props.disabled"
      class="peer sr-only"
      @change="onChange"
    >
    <span
      :class="[
        'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-brand-primary)]',
        isChecked
          ? 'border-[var(--color-brand-primary)]'
          : 'border-[#3f3f3f] bg-[var(--color-surface-input)] hover:border-[var(--color-text-secondary)]'
      ]"
    >
      <span
        v-if="isChecked"
        class="h-2 w-2 rounded-full bg-[var(--color-brand-primary)]"
      />
    </span>
    <span v-if="props.label || $slots.default" class="text-[var(--color-text-primary)]">
      <slot>{{ props.label }}</slot>
    </span>
  </label>
</template>
