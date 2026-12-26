<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  currentPage: number
  totalPages: number
}

type PageToken = number | 'ellipsis-start' | 'ellipsis-end'

const props = defineProps<Props>()

const emit = defineEmits<{
  change: [page: number]
}>()

const pageTokens = computed<PageToken[]>(() => {
  const total = props.totalPages
  const current = props.currentPage
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1)
  }

  const tokens: PageToken[] = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) {
    tokens.push('ellipsis-start')
  }
  for (let p = start; p <= end; p++) {
    tokens.push(p)
  }
  if (end < total - 1) {
    tokens.push('ellipsis-end')
  }
  tokens.push(total)
  return tokens
})

function goTo(page: number): void {
  if (page < 1 || page > props.totalPages || page === props.currentPage) {
    return
  }
  emit('change', page)
}
</script>

<template>
  <nav
    v-if="props.totalPages > 0"
    aria-label="Sayfalama"
    class="flex items-center justify-center gap-1.5"
  >
    <button
      type="button"
      :disabled="props.currentPage <= 1"
      aria-label="Önceki sayfa"
      class="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] text-[var(--color-text-secondary)] hover:text-[#111827] hover:border-[#4a4a4a] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      @click="goTo(props.currentPage - 1)"
    >
      <AtomsBaseIcon name="chevron-left" :size="15" />
    </button>

    <template v-for="token in pageTokens" :key="String(token)">
      <span
        v-if="typeof token !== 'number'"
        class="flex h-8 w-6 items-center justify-center text-xs text-[var(--color-text-muted)] select-none"
      >
        ...
      </span>
      <button
        v-else
        type="button"
        :aria-current="token === props.currentPage ? 'page' : undefined"
        :class="[
          'flex h-8 min-w-[2rem] px-2 items-center justify-center rounded-[2px] border text-xs font-semibold transition-colors',
          token === props.currentPage
            ? 'border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] text-white'
            : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] text-[var(--color-text-secondary)] hover:text-[#111827] hover:border-[#4a4a4a]'
        ]"
        @click="goTo(token)"
      >
        {{ token }}
      </button>
    </template>

    <button
      type="button"
      :disabled="props.currentPage >= props.totalPages"
      aria-label="Sonraki sayfa"
      class="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] text-[var(--color-text-secondary)] hover:text-[#111827] hover:border-[#4a4a4a] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      @click="goTo(props.currentPage + 1)"
    >
      <AtomsBaseIcon name="chevron-right" :size="15" />
    </button>
  </nav>
</template>
