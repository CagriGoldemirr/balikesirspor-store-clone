<script setup lang="ts">
interface Props {
  modelValue: string
  placeholder?: string
  buttonAriaLabel?: string
  size?: 'sm' | 'md'
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Arama yap',
  buttonAriaLabel: 'Ara',
  size: 'md'
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  submit: [query: string]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

function handleSubmit(): void {
  emit('submit', props.modelValue.trim())
}
</script>

<template>
  <form class="relative w-full" role="search" @submit.prevent="handleSubmit">
    <AtomsBaseInput
      :model-value="props.modelValue"
      type="search"
      :placeholder="props.placeholder"
      :size="props.size"
      class="pr-10"
      @update:model-value="emit('update:modelValue', $event)"
      @focus="emit('focus', $event)"
      @blur="emit('blur', $event)"
    />
    <button
      type="submit"
      :aria-label="props.buttonAriaLabel"
      class="absolute right-0 top-0 flex h-full w-10 items-center justify-center text-[var(--color-text-secondary)] hover:text-[#111827] transition-colors focus:outline-none"
    >
      <AtomsBaseIcon name="search" :size="18" />
    </button>
  </form>
</template>
