<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { LocationQueryValue } from 'vue-router'
import { API_BASE_URL } from '~/composables/useApi'
import { useFavoritesStore } from '~/stores/favorites'
import { useUiStore } from '~/stores/ui'
import type {
  ApiResponse,
  Collection,
  PaginationMeta,
  Product,
  ProductSortOption
} from '~/types/catalog'

interface CollectionDetailData {
  collection: Collection
  products: Product[]
  pagination: PaginationMeta
}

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
  return num === 24 || num === 36 ? num : 12
}

function parsePage(raw: string): number {
  const num = Number(raw)
  return Number.isInteger(num) && num >= 1 ? num : 1
}

const route = useRoute()
const router = useRouter()
const uiStore = useUiStore()
const favoritesStore = useFavoritesStore()

const slug = computed(() => {
  const raw = route.params.slug
  return Array.isArray(raw) ? (raw[0] ?? '') : (raw ?? '')
})

const currentPage = computed(() => parsePage(getQueryStr(route.query.page)))
const currentLimit = computed(() => parseLimit(getQueryStr(route.query.limit)))
const currentSort = computed<ProductSortOption>(() => parseSort(getQueryStr(route.query.sort)))
const viewMode = ref<'grid' | 'list'>('grid')

onMounted(() => {
  favoritesStore.hydrate()
})

const apiQuery = computed(() => ({
  page: currentPage.value,
  limit: currentLimit.value,
  sort: currentSort.value
}))

const { data: res, pending, error } = await useFetch<ApiResponse<CollectionDetailData>>(
  () => `${API_BASE_URL}/collections/${slug.value}`,
  {
    query: apiQuery,
    watch: [slug, apiQuery]
  }
)

const collection = computed(() => res.value?.data?.collection ?? null)
const products = computed(() => res.value?.data?.products ?? [])
const pagination = computed(
  () =>
    res.value?.data?.pagination ?? {
      page: currentPage.value,
      limit: currentLimit.value,
      total: 0,
      totalPages: 1
    }
)

useSeoMeta({
  title: () =>
    collection.value
      ? `${collection.value.name} | Balıkesirspor Store`
      : 'Koleksiyon | Balıkesirspor Store',
  description: () => collection.value?.description || 'Balıkesirspor özel seri ürünleri.'
})

function updateQuery(patch: Record<string, string | undefined>): void {
  const next: Record<string, string> = {}
  const entries = Object.entries({
    page: String(currentPage.value),
    limit: String(currentLimit.value),
    sort: currentSort.value,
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

function handleToggleFavorite(productId: number): void {
  const target = products.value.find((item) => item.id === productId)
  if (target) {
    favoritesStore.toggle(target)
  }
}
</script>

<template>
  <div class="site-container py-5">
    <div v-if="error && error.statusCode === 404" class="py-10">
      <MoleculesEmptyState
        variant="panel"
        title="Koleksiyon bulunamadı"
        description="Aradığınız seri kaldırılmış veya bağlantı hatalı olabilir."
      >
        <template #action>
          <NuxtLink
            to="/"
            class="inline-flex h-9 items-center justify-center rounded-sm bg-[var(--color-brand-primary)] px-4 text-xs font-medium text-white hover:bg-[var(--color-brand-primary-dark)]"
          >
            Ana Sayfaya Dön
          </NuxtLink>
        </template>
      </MoleculesEmptyState>
    </div>

    <div v-else-if="error" class="py-6">
      <AtomsBaseAlert variant="warning" title="Koleksiyon verisi yüklenemedi">
        Yerel API sunucusunun çalıştığından emin olup sayfayı yenileyin.
      </AtomsBaseAlert>
    </div>

    <template v-else>
      <div class="mb-5 space-y-2 border-b border-[var(--color-border-subtle)] pb-4">
        <MoleculesBreadcrumb
          :items="[
            { label: 'Anasayfa', to: '/' },
            { label: collection?.name || slug }
          ]"
        />
        <AtomsBaseHeading :level="1" size="xl" uppercase>
          {{ collection?.name || slug }}
        </AtomsBaseHeading>
        <p v-if="collection?.description" class="text-sm text-[var(--color-text-secondary)]">
          {{ collection.description }}
        </p>
      </div>

      <OrganismsProductGrid
        :products="products"
        :pagination="pagination"
        :view-mode="viewMode"
        :sort="currentSort"
        :limit="currentLimit"
        :loading="pending"
        :favorite-ids="favoritesStore.favoriteIds"
        :has-active-filters="false"
        @update:view-mode="viewMode = $event"
        @update:sort="updateQuery({ page: '1', sort: $event })"
        @update:limit="updateQuery({ page: '1', limit: String($event) })"
        @page-change="updateQuery({ page: String($event) })"
        @toggle-favorite="handleToggleFavorite"
        @quick-view="uiStore.openQuickView($event)"
        @clear-filters="updateQuery({ page: '1' })"
      />
    </template>

    <OrganismsQuickViewModal
      :product="uiStore.quickViewProduct"
      @close="uiStore.closeQuickView()"
    />
  </div>
</template>
