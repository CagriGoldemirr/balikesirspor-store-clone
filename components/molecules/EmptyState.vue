<script setup lang="ts">
interface Props {
  title?: string
  description?: string
  variant?: 'empty' | 'panel'
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Ürün Bulunamadı...',
  description: undefined,
  variant: 'empty'
})
</script>

<template>
  <AtomsBaseAlert v-if="props.variant === 'empty'" variant="empty">
    <p>{{ props.title }}</p>
    <p v-if="props.description" class="mt-1 text-xs opacity-90">
      {{ props.description }}
    </p>
    <div v-if="$slots.action" class="mt-3">
      <slot name="action" />
    </div>
  </AtomsBaseAlert>

  <div
    v-else
    class="flex flex-col items-center justify-center rounded-sm border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-6 py-12 text-center"
  >
    <AtomsBaseIcon name="package" :size="36" class="mb-3 text-[var(--color-text-muted)]" />
    <p class="text-base font-semibold text-[var(--color-text-primary)]">
      {{ props.title }}
    </p>
    <p v-if="props.description" class="mt-1.5 max-w-md text-sm text-[var(--color-text-secondary)]">
      {{ props.description }}
    </p>
    <div v-if="$slots.action" class="mt-5">
      <slot name="action" />
    </div>
  </div>
</template>
