<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Product } from '~/types/catalog'

interface Props {
  title: string
  products: Product[]
  loading?: boolean
  favoriteIds?: number[]
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  favoriteIds: () => []
})

const emit = defineEmits<{
  'toggle-favorite': [productId: number]
  'quick-view': [product: Product]
}>()

const VISIBLE_COUNT = 4
const startIndex = ref(0)

watch(
  () => props.products.length,
  () => {
    startIndex.value = 0
  }
)

const total = computed(() => props.products.length)
const canSlide = computed(() => total.value > 1)

// Elimizdeki ürün sayısından fazla kart üretmiyoruz; boşluğu placeholder ile tamamlamıyoruz.
const displayCount = computed(() => Math.min(VISIBLE_COUNT, total.value))

const visibleProducts = computed(() => {
  const list = props.products
  const len = list.length
  const count = displayCount.value
  if (len === 0 || count === 0) {
    return []
  }

  const base = ((startIndex.value % len) + len) % len

  return Array.from({ length: count }, (_, idx) => {
    const product = list[(base + idx) % len]!
    return {
      key: `${product.id}-${base}-${idx}`,
      product
    }
  })
})

const gridColsClass = computed(() => {
  if (displayCount.value === 1) return 'grid-cols-1 max-w-xs'
  if (displayCount.value === 2) return 'grid-cols-2 max-w-2xl'
  if (displayCount.value === 3) return 'grid-cols-2 sm:grid-cols-3 max-w-5xl'
  return 'grid-cols-2 sm:grid-cols-3.5 md:grid-cols-4'
})

function prev(): void {
  const len = total.value
  if (!canSlide.value || len === 0) {
    return
  }
  startIndex.value = (startIndex.value - 1 + len) % len
}

function next(): void {
  const len = total.value
  if (!canSlide.value || len === 0) {
    return
  }
  startIndex.value = (startIndex.value + 1) % len
}
</script>

<template>
  <section class="site-container">
    <div class="mb-3 flex items-center gap-4">
      <h2 class="shrink-0 text-[14px] font-semibold uppercase tracking-wide text-[#111827]">
        {{ props.title }}
      </h2>
      <span class="h-px flex-1 bg-[var(--color-border-subtle)]" aria-hidden="true" />
      <div class="flex shrink-0 items-center gap-1">
        <button
          type="button"
          :disabled="!canSlide"
          aria-label="Önceki ürünler"
          class="flex h-6 w-6 items-center justify-center rounded-[2px] border border-[#3a3a3a] bg-[#262626] text-[#374151] transition-colors hover:border-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)] hover:text-[#111827] disabled:cursor-not-allowed disabled:opacity-40"
          @click="prev"
        >
          <AtomsBaseIcon name="chevron-left" :size="13" />
        </button>
        <button
          type="button"
          :disabled="!canSlide"
          aria-label="Sonraki ürünler"
          class="flex h-6 w-6 items-center justify-center rounded-[2px] border border-[#3a3a3a] bg-[#262626] text-[#374151] transition-colors hover:border-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)] hover:text-[#111827] disabled:cursor-not-allowed disabled:opacity-40"
          @click="next"
        >
          <AtomsBaseIcon name="chevron-right" :size="13" />
        </button>
      </div>
    </div>

    <div v-if="props.loading" class="grid grid-cols-2 gap-3 sm:gap-3.5 md:grid-cols-4">
      <div
        v-for="n in 4"
        :key="n"
        class="space-y-2.5 border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-2.5"
      >
        <AtomsBaseSkeleton class="aspect-square w-full" height="auto" />
        <AtomsBaseSkeleton height="12px" width="72%" variant="text" class="mx-auto" />
        <AtomsBaseSkeleton height="14px" width="38%" variant="text" class="mx-auto" />
      </div>
    </div>

    <div
      v-else-if="visibleProducts.length > 0"
      class="grid gap-3 sm:gap-3.5"
      :class="gridColsClass"
    >
      <MoleculesProductCard
        v-for="item in visibleProducts"
        :key="item.key"
        :product="item.product"
        :is-favorite="props.favoriteIds.includes(item.product.id)"
        @toggle-favorite="emit('toggle-favorite', $event)"
        @quick-view="emit('quick-view', $event)"
      />
    </div>

    <MoleculesEmptyState v-else title="Ürün Bulunamadı..." />
  </section>
</template>
