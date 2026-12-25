<script setup lang="ts">
import { computed, ref } from 'vue'
import { API_BASE_URL } from '~/composables/useApi'
import { useFavoritesStore } from '~/stores/favorites'
import type { ApiResponse, Banner, CategoryTreeNode, Product } from '~/types/catalog'

useSeoMeta({
  title: 'Balıkesirspor Store | Resmi Taraftar Ürünleri Klonu',
  description: 'Balıkesirspor lisanslı forma, atkı, bere, kışlık ve taraftar ürünleri — eğitim amaçlı Nuxt 3 e-ticaret klonu.',
  ogTitle: 'Balıkesirspor Store | Resmi Taraftar Ürünleri Klonu',
  ogDescription: 'Formalar, atkı-bere-eldiven ve kışlık yeni ürünler tek çatı altında.'
})

const [
  { data: categoriesRes, error: categoriesError },
  { data: bannersRes },
  { data: formalarRes, pending: formalarPending },
  { data: atkiRes, pending: atkiPending },
  { data: kislikRes, pending: kislikPending }
] = await Promise.all([
  useFetch<ApiResponse<CategoryTreeNode[]>>(`${API_BASE_URL}/categories`, {
    key: 'home-categories',
    default: () => ({ success: true, data: [] })
  }),
  useFetch<ApiResponse<Banner[]>>(`${API_BASE_URL}/banners`, {
    key: 'home-banners',
    query: { position: 'hero' },
    default: () => ({ success: true, data: [] })
  }),
  useFetch<ApiResponse<Product[]>>(`${API_BASE_URL}/products/featured`, {
    key: 'home-featured-formalar',
    query: { type: 'formalar' },
    default: () => ({ success: true, data: [] })
  }),
  useFetch<ApiResponse<Product[]>>(`${API_BASE_URL}/products/featured`, {
    key: 'home-featured-atki',
    query: { type: 'atki' },
    default: () => ({ success: true, data: [] })
  }),
  useFetch<ApiResponse<Product[]>>(`${API_BASE_URL}/products/featured`, {
    key: 'home-featured-kislik',
    query: { type: 'kislik' },
    default: () => ({ success: true, data: [] })
  })
])

const categories = computed(() => categoriesRes.value?.data ?? [])
const banners = computed(() => bannersRes.value?.data ?? [])
const formalar = computed(() => formalarRes.value?.data ?? [])
const atkiUrunleri = computed(() => atkiRes.value?.data ?? [])
const kislikUrunleri = computed(() => kislikRes.value?.data ?? [])

const apiOffline = computed(() => Boolean(categoriesError.value))
const quickViewProduct = ref<Product | null>(null)
const favoritesStore = useFavoritesStore()

function toggleFavorite(productId: number): void {
  const allProducts = [
    ...formalar.value,
    ...atkiUrunleri.value,
    ...kislikUrunleri.value
  ]
  const found = allProducts.find((p) => p.id === productId)
  if (found) {
    favoritesStore.toggle(found)
  }
}

function openQuickView(product: Product): void {
  quickViewProduct.value = product
}
</script>

<template>
  <div class="pb-6">
    <div v-if="apiOffline" class="site-container pt-4">
      <AtomsBaseAlert variant="warning" title="Yerel API sunucusuna ulaşılamadı">
        Ürün ve kategori verilerinin yüklenmesi için ikinci bir terminalde
        <code class="rounded bg-black/40 px-1.5 py-0.5 text-xs">npm run api</code>
        komutunu çalıştırıp sayfayı yenile.
      </AtomsBaseAlert>
    </div>

    <OrganismsHeroSection :categories="categories" :banners="banners" />

    <div class="mt-8 space-y-9">
      <OrganismsProductCarousel
        title="FORMALAR"
        :products="formalar"
        :loading="formalarPending"
        :favorite-ids="favoritesStore.favoriteIds"
        @toggle-favorite="toggleFavorite"
        @quick-view="openQuickView"
      />

      <OrganismsProductCarousel
        title="ATKI-BERE-ELDİVEN"
        :products="atkiUrunleri"
        :loading="atkiPending"
        :favorite-ids="favoritesStore.favoriteIds"
        @toggle-favorite="toggleFavorite"
        @quick-view="openQuickView"
      />

      <OrganismsProductCarousel
        title="KIŞLIK YENİ ÜRÜNLER"
        :products="kislikUrunleri"
        :loading="kislikPending"
        :favorite-ids="favoritesStore.favoriteIds"
        @toggle-favorite="toggleFavorite"
        @quick-view="openQuickView"
      />
    </div>

    <OrganismsQuickViewModal
      :product="quickViewProduct"
      @close="quickViewProduct = null"
    />
  </div>
</template>
