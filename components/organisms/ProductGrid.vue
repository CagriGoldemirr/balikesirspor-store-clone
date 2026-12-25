<script setup lang="ts">
import type { PaginationMeta, Product, ProductSortOption } from '~/types/catalog'

interface Props {
  products: Product[]
  pagination: PaginationMeta
  viewMode: 'grid' | 'list'
  sort: ProductSortOption
  limit: number
  loading?: boolean
  favoriteIds?: number[]
  hasActiveFilters?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  favoriteIds: () => [],
  hasActiveFilters: false
})

const emit = defineEmits<{
  'update:viewMode': [mode: 'grid' | 'list']
  'update:sort': [sort: ProductSortOption]
  'update:limit': [limit: number]
  'page-change': [page: number]
  'toggle-favorite': [productId: number]
  'quick-view': [product: Product]
  'clear-filters': []
}>()
</script>

<template>
  <div class="min-w-0 flex-1">
    <!-- Yüklenme durumu -->
    <template v-if="props.loading">
      <MoleculesCategoryToolbar
        :view-mode="props.viewMode"
        :sort="props.sort"
        :limit="props.limit"
        @update:view-mode="emit('update:viewMode', $event)"
        @update:sort="emit('update:sort', $event)"
        @update:limit="emit('update:limit', $event)"
      />
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5">
        <div
          v-for="n in 6"
          :key="n"
          class="space-y-2.5 border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-2.5"
        >
          <AtomsBaseSkeleton class="aspect-square w-full" height="auto" />
          <AtomsBaseSkeleton height="12px" width="70%" variant="text" class="mx-auto" />
          <AtomsBaseSkeleton height="14px" width="38%" variant="text" class="mx-auto" />
        </div>
      </div>
    </template>

    <!-- Boş sonuç (araç çubuğu yok, yalnızca zeytin şerit) -->
    <MoleculesEmptyState
      v-else-if="props.products.length === 0"
      title="Ürün Bulunamadı..."
      :description="props.hasActiveFilters ? 'Seçtiğiniz filtrelerle eşleşen ürün bulunmuyor.' : undefined"
    >
      <template v-if="props.hasActiveFilters" #action>
        <AtomsBaseButton variant="secondary" size="sm" @click="emit('clear-filters')">
          Filtreleri Temizle
        </AtomsBaseButton>
      </template>
    </MoleculesEmptyState>

    <!-- Ürünler ve sayfalama -->
    <template v-else>
      <MoleculesCategoryToolbar
        :view-mode="props.viewMode"
        :sort="props.sort"
        :limit="props.limit"
        :total="props.pagination.total"
        @update:view-mode="emit('update:viewMode', $event)"
        @update:sort="emit('update:sort', $event)"
        @update:limit="emit('update:limit', $event)"
      />

      <div
        v-if="props.viewMode === 'grid'"
        class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5"
      >
        <MoleculesProductCard
          v-for="product in props.products"
          :key="product.id"
          :product="product"
          :is-favorite="props.favoriteIds.includes(product.id)"
          @toggle-favorite="emit('toggle-favorite', $event)"
          @quick-view="emit('quick-view', $event)"
        />
      </div>

      <div v-else class="space-y-3">
        <MoleculesProductListRow
          v-for="product in props.products"
          :key="product.id"
          :product="product"
          :is-favorite="props.favoriteIds.includes(product.id)"
          @toggle-favorite="emit('toggle-favorite', $event)"
          @quick-view="emit('quick-view', $event)"
        />
      </div>

      <div class="mt-7">
        <MoleculesPagination
          :current-page="props.pagination.page"
          :total-pages="props.pagination.totalPages"
          @change="emit('page-change', $event)"
        />
      </div>
    </template>
  </div>
</template>
