<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { LocationQueryValue } from 'vue-router'
import type { FilterApplyPayload } from '~/components/organisms/FilterSidebar.vue'
import { API_BASE_URL } from '~/composables/useApi'
import { useUiStore } from '~/stores/ui'
import type {
  ApiResponse,
  CategoryDetailData,
  CategoryTreeNode,
  Collection,
  ProductSize,
  ProductSortOption
} from '~/types/catalog'

const VALID_SIZES = new Set<string>([
  'XS',
  'S',
  'M',
  'L',
  'XL',
  'XXL',
  '2XL',
  '3XL',
  '4XL',
  '5XL',
  '116',
  '128',
  '140',
  '152',
  '164',
  '4-5 Yaş',
  '6-7 Yaş',
  '8-9 Yaş',
  '10-11 Yaş',
  '12-13 Yaş',
  'Standart'
])

function getQueryStr(value: LocationQueryValue | LocationQueryValue[] | undefined): string {
  if (Array.isArray(value)) {
    return (value[0] ?? '').trim()
  }
  return (value ?? '').trim()
}

function parseSort(raw: string): ProductSortOption {
  if (raw === 'price_asc' || raw === 'price_desc' || raw === 'popular') {
    return raw
  }
  return 'newest'
}

function parseLimit(raw: string): number {
  const num = Number(raw)
  if (num === 24 || num === 36) {
    return num
  }
  return 12
}

function parsePage(raw: string): number {
  const num = Number(raw)
  if (Number.isInteger(num) && num >= 1) {
    return num
  }
  return 1
}

function parseSize(raw: string): ProductSize | '' {
  return VALID_SIZES.has(raw) ? (raw as ProductSize) : ''
}

function parseNonNegNumber(raw: string): string {
  if (!raw) {
    return ''
  }
  const num = Number(raw)
  return Number.isFinite(num) && num >= 0 ? raw : ''
}

const route = useRoute()
const router = useRouter()
const uiStore = useUiStore()

const slug = computed(() => {
  const raw = route.params.slug
  return Array.isArray(raw) ? (raw[0] ?? '') : (raw ?? '')
})

const currentPage = computed(() => parsePage(getQueryStr(route.query.page)))
const currentLimit = computed(() => parseLimit(getQueryStr(route.query.limit)))
const currentSort = computed<ProductSortOption>(() => parseSort(getQueryStr(route.query.sort)))
const activeMinPrice = computed(() => parseNonNegNumber(getQueryStr(route.query.minPrice)))
const activeMaxPrice = computed(() => parseNonNegNumber(getQueryStr(route.query.maxPrice)))
const activeSize = computed<ProductSize | ''>(() => parseSize(getQueryStr(route.query.size)))
const activeCollection = computed(() => getQueryStr(route.query.collection))
const activeDiscount = computed(() => getQueryStr(route.query.discount) === 'true')
const activeInStock = computed(() => getQueryStr(route.query.inStock) === 'true')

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

const viewMode = ref<'grid' | 'list'>('grid')
const tempFavoriteIds = ref<number[]>([])

const apiQuery = computed(() => ({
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
  { data: categoryDetailRes, pending, error },
  { data: categoriesRes },
  { data: collectionsRes }
] = await Promise.all([
  useFetch<ApiResponse<CategoryDetailData>>(
    () => `${API_BASE_URL}/categories/${slug.value}`,
    {
      query: apiQuery,
      watch: [slug, apiQuery]
    }
  ),
  useFetch<ApiResponse<CategoryTreeNode[]>>(`${API_BASE_URL}/categories`, {
    key: 'category-page-tree',
    default: () => ({ success: true, data: [] })
  }),
  useFetch<ApiResponse<Collection[]>>(`${API_BASE_URL}/collections`, {
    key: 'category-page-collections',
    default: () => ({ success: true, data: [] })
  })
])

const detail = computed(() => categoryDetailRes.value?.data ?? null)
const categoryTree = computed(() => categoriesRes.value?.data ?? [])
const collections = computed(() => collectionsRes.value?.data ?? [])

const category = computed(() => detail.value?.category ?? null)
const parentCategory = computed(() => detail.value?.parent ?? null)
const childCategories = computed(() => detail.value?.children ?? [])
const products = computed(() => detail.value?.products ?? [])
const pagination = computed(
  () =>
    detail.value?.pagination ?? {
      page: currentPage.value,
      limit: currentLimit.value,
      total: 0,
      totalPages: 1
    }
)

const statusCode = computed(() => error.value?.statusCode ?? 0)

const breadcrumbItems = computed(() => {
  const items: { label: string; to?: string }[] = [{ label: 'Anasayfa', to: '/' }]
  if (parentCategory.value) {
    items.push({
      label: parentCategory.value.name,
      to: `/kategori/${parentCategory.value.slug}`
    })
  }
  if (category.value) {
    items.push({ label: category.value.name })
  }
  return items
})

useSeoMeta({
  title: () =>
    category.value
      ? `${category.value.name} | Balıkesirspor Store`
      : 'Kategori | Balıkesirspor Store',
  description: () =>
    category.value?.description ||
    'Balıkesirspor lisanslı taraftar ürünleri kategori listeleme sayfası.',
  ogTitle: () =>
    category.value
      ? `${category.value.name} | Balıkesirspor Store`
      : 'Kategori | Balıkesirspor Store'
})

function updateQuery(patch: Record<string, string | undefined>): void {
  const next: Record<string, string> = {}
  const entries = Object.entries({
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
    if (!val) {
      continue
    }
    if (key === 'page' && val === '1') {
      continue
    }
    if (key === 'limit' && val === '12') {
      continue
    }
    if (key === 'sort' && val === 'newest') {
      continue
    }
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

function handleSortChange(sort: ProductSortOption): void {
  updateQuery({ page: '1', sort })
}

function handleLimitChange(limit: number): void {
  updateQuery({ page: '1', limit: String(limit) })
}

function handlePageChange(page: number): void {
  updateQuery({ page: String(page) })
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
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

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  uiStore.closeMobileFilter()
})
</script>

<template>
  <div class="site-container py-5">
    <div v-if="error && statusCode === 404" class="py-10">
      <MoleculesEmptyState
        variant="panel"
        title="Kategori bulunamadı"
        description="Aradığınız kategori kaldırılmış veya bağlantı hatalı olabilir."
      >
        <template #action>
          <NuxtLink
            to="/"
            class="inline-flex h-9 items-center justify-center rounded-sm bg-[var(--color-brand-primary)] px-4 text-xs font-medium text-white transition-colors hover:bg-[var(--color-brand-primary-dark)]"
          >
            Ana Sayfaya Dön
          </NuxtLink>
        </template>
      </MoleculesEmptyState>
    </div>

    <div v-else-if="error" class="py-6">
      <AtomsBaseAlert variant="warning" title="Kategori verisi yüklenemedi">
        Yerel API sunucusunun (<code class="rounded bg-black/40 px-1.5 py-0.5 text-xs">npm run api</code>)
        çalıştığından emin olup sayfayı yenileyin.
      </AtomsBaseAlert>
    </div>

    <template v-else>
      <div class="mb-5 space-y-2">
        <MoleculesBreadcrumb :items="breadcrumbItems" />
        <div class="flex flex-wrap items-center justify-between gap-3">
          <AtomsBaseHeading :level="1" size="xl">
            {{ category?.name || slug }}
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

      <div class="flex items-start gap-3.5">
        <!-- Masaüstü sol filtre paneli: üst bardaki Kategoriler sütunuyla birebir aynı genişlik -->
        <div class="hidden w-[210px] shrink-0 md:block lg:w-[220px]">
          <OrganismsFilterSidebar
            :categories="categoryTree"
            :collections="collections"
            :active-category="category"
            :parent-category="parentCategory"
            :child-categories="childCategories"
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
          @update:sort="handleSortChange"
          @update:limit="handleLimitChange"
          @page-change="handlePageChange"
          @toggle-favorite="toggleFavorite"
          @quick-view="uiStore.openQuickView($event)"
          @clear-filters="handleClearFilters"
        />
      </div>
    </template>

    <!-- Mobil filtre çekmecesi -->
    <Teleport to="body">
      <div
        v-if="uiStore.isMobileFilterOpen"
        class="fixed inset-0 z-50 flex bg-black/75 md:hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Filtre paneli"
        @click.self="uiStore.closeMobileFilter()"
      >
        <div class="flex h-full w-[285px] max-w-[85vw] flex-col overflow-y-auto bg-[#141414] shadow-2xl">
          <div class="flex items-center justify-between border-b border-[var(--color-border-subtle)] px-4 py-3">
            <span class="text-sm font-semibold text-white">Filtre</span>
            <button
              type="button"
              aria-label="Kapat"
              class="flex h-8 w-8 items-center justify-center text-[var(--color-text-secondary)] hover:text-white"
              @click="uiStore.closeMobileFilter()"
            >
              <AtomsBaseIcon name="close" :size="18" />
            </button>
          </div>
          <div class="p-3">
            <OrganismsFilterSidebar
              :categories="categoryTree"
              :collections="collections"
              :active-category="category"
              :parent-category="parentCategory"
              :child-categories="childCategories"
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
        </div>
      </div>
    </Teleport>

    <OrganismsQuickViewModal
      :product="uiStore.quickViewProduct"
      @close="uiStore.closeQuickView()"
    />
  </div>
</template>
