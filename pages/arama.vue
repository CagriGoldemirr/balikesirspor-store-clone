<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { LocationQueryValue } from 'vue-router'
import type { FilterApplyPayload } from '~/components/organisms/FilterSidebar.vue'
import { API_BASE_URL } from '~/composables/useApi'
import { useUiStore } from '~/stores/ui'
import type {
  CategoryTreeNode,
  Collection,
  PaginatedResponse,
  ApiResponse,
  ProductSize,
  ProductSortOption
} from '~/types/catalog'

function getQueryStr(value: LocationQueryValue | LocationQueryValue[] | undefined): string {
  if (Array.isArray(value)) return (value[0] ?? '').trim()
  return (value ?? '').trim()
}

function parseSort(raw: string): ProductSortOption {
  if (raw === 'price_asc' || raw === 'price_desc' || raw === 'popular') return raw
  return 'newest'
}

function parseLimit(raw: string): number {
  const num = Number(raw)
  return num === 24 || num === 36 ? num : 12
}

function parsePage(raw: string): number {
  const num = Number(raw)
  return Number.isInteger(num) && num >= 1 ? num : 1
}

const route = useRoute()
const router = useRouter()
const uiStore = useUiStore()

const searchQuery = computed(() => getQueryStr(route.query.q))
const currentPage = computed(() => parsePage(getQueryStr(route.query.page)))
const currentLimit = computed(() => parseLimit(getQueryStr(route.query.limit)))
const currentSort = computed<ProductSortOption>(() => parseSort(getQueryStr(route.query.sort)))
const activeMinPrice = computed(() => getQueryStr(route.query.minPrice))
const activeMaxPrice = computed(() => getQueryStr(route.query.maxPrice))
const activeSize = computed(() => (getQueryStr(route.query.size) as ProductSize | '') || '')
const activeCollection = computed(() => getQueryStr(route.query.collection))
const activeDiscount = computed(() => getQueryStr(route.query.discount) === 'true')
const activeInStock = computed(() => getQueryStr(route.query.inStock) === 'true')

const viewMode = ref<'grid' | 'list'>('grid')
const tempFavoriteIds = ref<number[]>([])

const apiQuery = computed(() => ({
  q: searchQuery.value,
  page: currentPage.value,
  limit: currentLimit.value,
  sort: currentSort.value,
  ...(activeMinPrice.value ? { minPrice: activeMinPrice.value } : {}),
  ...(activeMaxPrice.value ? { maxPrice: activeMaxPrice.value } : {}),
  ...(activeSize.value ? { size: activeSize.value } : {}),
  ...(activeCollection.value ? { collection: activeCollection.value } : {}),
  ...(activeDiscount.value ? { discount: 'true' } : {}),
  ...(activeInStock.value ? { inStock: 'true' } : {})
}))

const [
  { data: searchRes, pending, error },
  { data: categoriesRes },
  { data: collectionsRes }
] = await Promise.all([
  useFetch<PaginatedResponse<any>>(`${API_BASE_URL}/search`, {
    query: apiQuery,
    watch: [apiQuery]
  }),
  useFetch<ApiResponse<CategoryTreeNode[]>>(`${API_BASE_URL}/categories`, {
    key: 'search-page-categories',
    default: () => ({ success: true, data: [] })
  }),
  useFetch<ApiResponse<Collection[]>>(`${API_BASE_URL}/collections`, {
    key: 'search-page-collections',
    default: () => ({ success: true, data: [] })
  })
])

const products = computed(() => searchRes.value?.data ?? [])
const pagination = computed(
  () =>
    searchRes.value?.pagination ?? {
      page: currentPage.value,
      limit: currentLimit.value,
      total: 0,
      totalPages: 1
    }
)
const categoryTree = computed(() => categoriesRes.value?.data ?? [])
const collections = computed(() => collectionsRes.value?.data ?? [])

const hasActiveFilters = computed(() =>
  Boolean(
    activeMinPrice.value ||
    activeMaxPrice.value ||
    activeSize.value ||
    activeCollection.value ||
    activeDiscount.value ||
    activeInStock.value
  )
)

useSeoMeta({
  title: () =>
    searchQuery.value
      ? `"${searchQuery.value}" Arama Sonuçları | Balıkesirspor Store`
      : 'Arama | Balıkesirspor Store'
})

function updateQuery(patch: Record<string, string | undefined>): void {
  const next: Record<string, string> = {}
  const entries = Object.entries({
    q: searchQuery.value || undefined,
    page: String(currentPage.value),
    limit: String(currentLimit.value),
    sort: currentSort.value,
    minPrice: activeMinPrice.value || undefined,
    maxPrice: activeMaxPrice.value || undefined,
    size: activeSize.value || undefined,
    collection: activeCollection.value || undefined,
    discount: activeDiscount.value ? 'true' : undefined,
    inStock: activeInStock.value ? 'true' : undefined,
    ...patch
  })

  for (const [key, val] of entries) {
    if (!val) continue
    if (key === 'page' && val === '1') continue
    if (key === 'limit' && val === '12') continue
    if (key === 'sort' && val === 'newest') continue
    next[key] = val
  }
  void router.push({ query: next })
}

function handleApplyFilters(payload: FilterApplyPayload): void {
  updateQuery({
    page: '1',
    minPrice: payload.minPrice || undefined,
    maxPrice: payload.maxPrice || undefined,
    size: payload.size || undefined,
    collection: payload.collection || undefined,
    discount: payload.discount ? 'true' : undefined,
    inStock: payload.inStock ? 'true' : undefined
  })
  uiStore.closeMobileFilter()
}

function handleClearFilters(): void {
  updateQuery({
    page: '1',
    minPrice: undefined,
    maxPrice: undefined,
    size: undefined,
    collection: undefined,
    discount: undefined,
    inStock: undefined
  })
  uiStore.closeMobileFilter()
}

function toggleFavorite(productId: number): void {
  if (tempFavoriteIds.value.includes(productId)) {
    tempFavoriteIds.value = tempFavoriteIds.value.filter((id) => id !== productId)
  } else {
    tempFavoriteIds.value = [...tempFavoriteIds.value, productId]
  }
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && uiStore.isMobileFilterOpen) {
    uiStore.closeMobileFilter()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  uiStore.closeMobileFilter()
})
</script>

<template>
  <div class="site-container py-5">
    <div class="mb-5 space-y-2">
      <MoleculesBreadcrumb
        :items="[
          { label: 'Anasayfa', to: '/' },
          { label: searchQuery ? `Arama: ${searchQuery}` : 'Arama' }
        ]"
      />
      <div class="flex flex-wrap items-center justify-between gap-3">
        <AtomsBaseHeading :level="1" size="xl">
          {{ searchQuery ? `"${searchQuery}" için arama sonuçları` : 'Ürün Arama' }}
        </AtomsBaseHeading>
        <AtomsBaseButton
          variant="secondary"
          size="sm"
          class="md:hidden"
          @click="uiStore.openMobileFilter()"
        >
          <AtomsBaseIcon name="filter" :size="14" />
          Filtrele
        </AtomsBaseButton>
      </div>
    </div>

    <div v-if="error" class="py-6">
      <AtomsBaseAlert variant="warning" title="Arama sonuçları yüklenemedi">
        Yerel API sunucusunun çalıştığından emin olup sayfayı yenileyin.
      </AtomsBaseAlert>
    </div>

    <div v-else class="flex items-start gap-3.5">
      <div class="hidden w-[210px] shrink-0 md:block lg:w-[220px]">
        <OrganismsFilterSidebar
          :categories="categoryTree"
          :collections="collections"
          :show-category-section="false"
          :show-extended-filters="true"
          :min-price="activeMinPrice"
          :max-price="activeMaxPrice"
          :selected-size="activeSize"
          :selected-collection="activeCollection"
          :discount-only="activeDiscount"
          :in-stock-only="activeInStock"
          @apply="handleApplyFilters"
          @clear="handleClearFilters"
        />
      </div>

      <OrganismsProductGrid
        :products="products"
        :pagination="pagination"
        :view-mode="viewMode"
        :sort="currentSort"
        :limit="currentLimit"
        :loading="pending"
        :favorite-ids="tempFavoriteIds"
        :has-active-filters="hasActiveFilters"
        @update:view-mode="viewMode = $event"
        @update:sort="updateQuery({ page: '1', sort: $event })"
        @update:limit="updateQuery({ page: '1', limit: String($event) })"
        @page-change="updateQuery({ page: String($event) })"
        @toggle-favorite="toggleFavorite"
        @quick-view="uiStore.openQuickView($event)"
        @clear-filters="handleClearFilters"
      />
    </div>

    <OrganismsQuickViewModal
      :product="uiStore.quickViewProduct"
      @close="uiStore.closeQuickView()"
    />
  </div>
</template>
