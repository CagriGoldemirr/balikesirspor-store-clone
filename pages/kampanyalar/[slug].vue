<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { LocationQueryValue } from 'vue-router'
import { API_BASE_URL } from '~/composables/useApi'
import { useFavoritesStore } from '~/stores/favorites'
import { useUiStore } from '~/stores/ui'
import type {
  ApiResponse,
  Campaign,
  PaginationMeta,
  Product,
  ProductSortOption
} from '~/types/catalog'
import { formatDate } from '~/utils/format'

interface CampaignDetailData {
  campaign: Campaign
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

const { data: res, pending, error } = await useFetch<ApiResponse<CampaignDetailData>>(
  () => `${API_BASE_URL}/campaigns/${slug.value}`,
  {
    query: apiQuery,
    watch: [slug, apiQuery]
  }
)

const campaign = computed(() => res.value?.data?.campaign ?? null)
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
    campaign.value
      ? `${campaign.value.title} | Balıkesirspor Store`
      : 'Kampanya | Balıkesirspor Store',
  description: () => campaign.value?.description || 'Balıkesirspor Store kampanya detayları.'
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
        title="Kampanya bulunamadı"
        description="Aradığınız kampanya sona ermiş veya bağlantı hatalı olabilir."
      >
        <template #action>
          <NuxtLink
            to="/kampanyalar"
            class="inline-flex h-9 items-center justify-center rounded-sm bg-[var(--color-brand-primary)] px-4 text-xs font-medium text-white hover:bg-[var(--color-brand-primary-dark)]"
          >
            Tüm Kampanyalara Dön
          </NuxtLink>
        </template>
      </MoleculesEmptyState>
    </div>

    <div v-else-if="error" class="py-6">
      <AtomsBaseAlert variant="warning" title="Kampanya verisi yüklenemedi">
        Yerel API sunucusunun çalıştığından emin olup sayfayı yenileyin.
      </AtomsBaseAlert>
    </div>

    <template v-else>
      <div class="mb-5 space-y-2 border-b border-[var(--color-border-subtle)] pb-4">
        <MoleculesBreadcrumb
          :items="[
            { label: 'Anasayfa', to: '/' },
            { label: 'Kampanyalar', to: '/kampanyalar' },
            { label: campaign?.title || slug }
          ]"
        />
        <div class="flex flex-wrap items-center gap-3">
          <span
            v-if="campaign?.discountLabel"
            class="bg-[var(--color-brand-primary)] px-2.5 py-0.5 text-[11px] font-bold uppercase text-white"
          >
            {{ campaign.discountLabel }}
          </span>
          <span v-if="campaign" class="text-xs text-[var(--color-text-muted)]">
            {{ formatDate(campaign.startDate) }} – {{ formatDate(campaign.endDate) }}
          </span>
        </div>
        <AtomsBaseHeading :level="1" size="xl">
          {{ campaign?.title || slug }}
        </AtomsBaseHeading>
        <p v-if="campaign?.description" class="text-sm text-[var(--color-text-secondary)]">
          {{ campaign.description }}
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
