<script setup lang="ts">
interface Props {
  modelValue: boolean
  label?: string
  id?: string
  name?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
  id: undefined,
  name: undefined,
  disabled: false
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

function onChange(event: Event): void {
  if (event.target instanceof HTMLInputElement) {
    emit('update:modelValue', event.target.checked)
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
      type="checkbox"
      :checked="props.modelValue"
      :disabled="props.disabled"
      class="peer sr-only"
      @change="onChange"
    >
    <span
      :class="[
        'flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-brand-primary)]',
        props.modelValue
          ? 'border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] text-white'
          : 'border-[#3f3f3f] bg-[var(--color-surface-input)] hover:border-[var(--color-text-secondary)]'
      ]"
    >
      <svg
        v-if="props.modelValue"
        class="h-3 w-3"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m20 6-11 11-5-5" />
      </svg>
    </span>
    <span v-if="props.label || $slots.default" class="text-[var(--color-text-primary)]">
      <slot>{{ props.label }}</slot>
    </span>
  </label>
</template>
