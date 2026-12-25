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

const canSlide = computed(() => props.products.length > VISIBLE_COUNT)
const maxStart = computed(() => Math.max(0, props.products.length - VISIBLE_COUNT))

const visibleProducts = computed(() =>
  props.products.slice(startIndex.value, startIndex.value + VISIBLE_COUNT)
)

function prev(): void {
  if (!canSlide.value) {
    return
  }
  startIndex.value = startIndex.value <= 0 ? maxStart.value : startIndex.value - 1
}

function next(): void {
  if (!canSlide.value) {
    return
  }
  startIndex.value = startIndex.value >= maxStart.value ? 0 : startIndex.value + 1
}
</script>

<template>
  <section class="site-container">
    <div class="mb-3 flex items-center gap-4">
      <h2 class="shrink-0 text-[14px] font-semibold uppercase tracking-wide text-[#f0f0f0]">
        {{ props.title }}
      </h2>
      <span class="h-px flex-1 bg-[var(--color-border-subtle)]" aria-hidden="true" />
      <div class="flex shrink-0 items-center gap-1">
        <button
          type="button"
          :disabled="!canSlide"
          aria-label="Önceki ürünler"
          class="flex h-6 w-6 items-center justify-center rounded-[2px] border border-[#3a3a3a] bg-[#262626] text-[#cfcfcf] transition-colors hover:border-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          @click="prev"
        >
          <AtomsBaseIcon name="chevron-left" :size="13" />
        </button>
        <button
          type="button"
          :disabled="!canSlide"
          aria-label="Sonraki ürünler"
          class="flex h-6 w-6 items-center justify-center rounded-[2px] border border-[#3a3a3a] bg-[#262626] text-[#cfcfcf] transition-colors hover:border-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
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
      class="grid grid-cols-2 gap-3 sm:gap-3.5 md:grid-cols-4"
    >
      <MoleculesProductCard
        v-for="product in visibleProducts"
        :key="product.id"
        :product="product"
        :is-favorite="props.favoriteIds.includes(product.id)"
        @toggle-favorite="emit('toggle-favorite', $event)"
        @quick-view="emit('quick-view', $event)"
      />
    </div>

    <MoleculesEmptyState v-else title="Ürün Bulunamadı..." />
  </section>
</template>
