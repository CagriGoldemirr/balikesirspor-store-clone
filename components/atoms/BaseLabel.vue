<script setup lang="ts">
interface Props {
  htmlFor?: string
  required?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  htmlFor: undefined,
  required: false
})
</script>

<template>
  <label
    :for="props.htmlFor"
    class="inline-block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5"
  >
    <slot />
    <span v-if="props.required" class="ml-0.5 text-[var(--color-brand-primary-text)]" aria-hidden="true">*</span>
  </label>
</template>
