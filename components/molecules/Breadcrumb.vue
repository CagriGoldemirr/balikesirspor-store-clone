<script setup lang="ts">
interface BreadcrumbItem {
  label: string
  to?: string
}

interface Props {
  items: BreadcrumbItem[]
}

const props = defineProps<Props>()
</script>

<template>
  <nav aria-label="Sayfa yolu" class="flex flex-wrap items-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
    <template v-for="(item, index) in props.items" :key="`${item.label}-${index}`">
      <AtomsBaseIcon
        v-if="index > 0"
        name="chevron-right"
        :size="12"
        class="text-[var(--color-text-muted)]"
      />
      <NuxtLink
        v-if="item.to && index < props.items.length - 1"
        :to="item.to"
        class="hover:text-[#111827] transition-colors"
      >
        {{ item.label }}
      </NuxtLink>
      <span
        v-else
        :class="index === props.items.length - 1 ? 'text-[var(--color-text-primary)]' : ''"
      >
        {{ item.label }}
      </span>
    </template>
  </nav>
</template>
