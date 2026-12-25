<script setup lang="ts">
interface Props {
  label?: string
  spacing?: 'none' | 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
  spacing: 'md'
})

const spacingClasses: Record<NonNullable<Props['spacing']>, string> = {
  none: 'my-0',
  sm: 'my-2',
  md: 'my-4',
  lg: 'my-6'
}
</script>

<template>
  <div
    v-if="props.label"
    :class="['flex items-center gap-3', spacingClasses[props.spacing]]"
    role="separator"
  >
    <span class="h-px flex-1 bg-[var(--color-border-subtle)]" />
    <span class="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
      {{ props.label }}
    </span>
    <span class="h-px flex-1 bg-[var(--color-border-subtle)]" />
  </div>
  <hr
    v-else
    :class="['border-0 border-t border-[var(--color-border-subtle)]', spacingClasses[props.spacing]]"
  >
</template>
