<script setup lang="ts">
interface Props {
  label: string
  htmlFor?: string
  required?: boolean
  error?: string
  hint?: string
}

const props = withDefaults(defineProps<Props>(), {
  htmlFor: undefined,
  required: false,
  error: undefined,
  hint: undefined
})
</script>

<template>
  <div class="w-full space-y-1">
    <AtomsBaseLabel :html-for="props.htmlFor" :required="props.required">
      {{ props.label }}
    </AtomsBaseLabel>
    <slot />
    <p v-if="props.error" class="text-xs text-[#f87171]" role="alert">
      {{ props.error }}
    </p>
    <p v-else-if="props.hint" class="text-xs text-[var(--color-text-muted)]">
      {{ props.hint }}
    </p>
  </div>
</template>
