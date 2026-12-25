<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { API_BASE_URL } from '~/composables/useApi'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'
import { useUiStore } from '~/stores/ui'
import type { ApiResponse, Product, ProductSize } from '~/types/catalog'
import { formatPrice } from '~/utils/format'

const route = useRoute()
const cartStore = useCartStore()
const favoritesStore = useFavoritesStore()
const uiStore = useUiStore()

const slug = computed(() => String(route.params.slug ?? ''))

const { data: productRes, pending, error } = await useFetch<ApiResponse<Product>>(
  () => `${API_BASE_URL}/products/${encodeURIComponent(slug.value)}`,
  {
    key: () => `product-detail-${slug.value}`,
    watch: [slug]
  }
)

const product = computed<Product | null>(() => productRes.value?.data ?? null)

const selectedImageIndex = ref(0)
const selectedSize = ref<ProductSize | 'Standart'>('Standart')
const quantity = ref(1)
const addedFeedback = ref('')

const availableSizes = computed<(ProductSize | 'Standart')[]>(() => {
  const variants = product.value?.variants ?? []
  if (variants.length > 0) {
    return variants.map((v) => v.size)
  }
  return ['Standart']
})

const activeVariant = computed(() => {
  const variants = product.value?.variants ?? []
  return variants.find((v) => v.size === selectedSize.value) ?? variants[0] ?? null
})

const maxStock = computed(() => activeVariant.value?.stock ?? 10)
const effectivePrice = computed(() => product.value?.discountPrice ?? product.value?.price ?? 0)
const hasDiscount = computed(
  () =>
    product.value?.discountPrice !== null &&
    product.value?.discountPrice !== undefined &&
    product.value.discountPrice < product.value.price
)

watch(
  product,
  (p) => {
    selectedImageIndex.value = 0
    quantity.value = 1
    addedFeedback.value = ''
    if (p?.variants?.length) {
      const inStockVariant = p.variants.find((v) => v.stock > 0) ?? p.variants[0]
      selectedSize.value = inStockVariant?.size ?? 'Standart'
    } else {
      selectedSize.value = 'Standart'
    }
  },
  { immediate: true }
)

const { data: relatedRes } = await useFetch<ApiResponse<Product[]>>(
  () => {
    const cat = product.value?.categorySlug
    return cat
      ? `${API_BASE_URL}/products?category=${encodeURIComponent(cat)}&limit=5`
      : `${API_BASE_URL}/products?limit=4`
  },
  {
    key: () => `related-${product.value?.categorySlug ?? 'all'}`,
    watch: [() => product.value?.categorySlug],
    default: () => ({ success: true, data: [] })
  }
)

const relatedProducts = computed(() =>
  (relatedRes.value?.data ?? [])
    .filter((item) => item.id !== product.value?.id)
    .slice(0, 4)
)

useSeoMeta({
  title: () =>
    product.value
      ? `${product.value.name} | Balıkesirspor Store`
      : 'Ürün Detay | Balıkesirspor Store',
  description: () =>
    product.value?.shortDescription ||
    'Balıkesirspor Store lisanslı taraftar ürünü detay sayfası.'
})

function handleAddToCart(): void {
  const p = product.value
  if (!p) return
  cartStore.hydrate()
  const qty = Math.min(Math.max(1, quantity.value), Math.max(1, maxStock.value))
  const ok = cartStore.addItem(p, selectedSize.value, qty)
  if (!ok) {
    addedFeedback.value = 'Bu ürün şu anda stokta bulunmuyor.'
    return
  }
  addedFeedback.value = `${p.name} (${selectedSize.value}) sepete eklendi.`
  uiStore.isMiniCartOpen = true
}

function handleToggleFavorite(): void {
  if (!product.value) return
  favoritesStore.hydrate()
  favoritesStore.toggle(product.value)
}

function handleRelatedToggleFavorite(productId: number): void {
  const target = relatedProducts.value.find((item) => item.id === productId)
  if (!target) return
  favoritesStore.hydrate()
  favoritesStore.toggle(target)
}
</script>

<template>
  <div class="site-container py-6">
    <MoleculesBreadcrumb
      class="mb-5"
      :items="[
        { label: 'Anasayfa', to: '/' },
        ...(product?.categorySlug
          ? [{ label: product.categorySlug.toUpperCase(), to: `/kategori/${product.categorySlug}` }]
          : []),
        { label: product?.name || 'Ürün Detay' }
      ]"
    />

    <div v-if="pending" class="grid gap-8 md:grid-cols-12">
      <div class="aspect-square animate-pulse border border-[var(--color-border-subtle)] bg-[#1f1f1f] md:col-span-6" />
      <div class="space-y-4 md:col-span-6">
        <div class="h-7 w-3/4 animate-pulse bg-[#262626]" />
        <div class="h-5 w-1/3 animate-pulse bg-[#262626]" />
        <div class="h-28 w-full animate-pulse bg-[#262626]" />
      </div>
    </div>

    <div v-else-if="error || !product" class="py-8">
      <MoleculesEmptyState
        title="Ürün Bulunamadı..."
        description="Aradığınız ürün kaldırılmış veya bağlantısı değişmiş olabilir."
      >
        <template #action>
          <NuxtLink
            to="/"
            class="inline-block bg-[var(--color-brand-primary)] px-4 py-2 text-xs font-semibold text-white"
          >
            Ana Sayfaya Dön
          </NuxtLink>
        </template>
      </MoleculesEmptyState>
    </div>

    <div v-else class="space-y-12">
      <div class="grid gap-8 md:grid-cols-12">
        <!-- Galeri -->
        <div class="space-y-3 md:col-span-6">
          <div class="relative aspect-square overflow-hidden border border-[var(--color-border-subtle)] bg-white p-4">
            <img
              :src="product.images?.[selectedImageIndex] || product.images?.[0] || '/images/brand/logo.png'"
              :alt="product.name"
              class="h-full w-full object-contain"
            >
          </div>
          <div v-if="(product.images?.length ?? 0) > 1" class="flex gap-2 overflow-x-auto">
            <button
              v-for="(img, idx) in product.images"
              :key="img + idx"
              type="button"
              class="h-16 w-16 shrink-0 border p-1 transition-colors"
              :class="
                idx === selectedImageIndex
                  ? 'border-[var(--color-brand-primary)] bg-white'
                  : 'border-[var(--color-border-subtle)] bg-[#1b1b1b]'
              "
              @click="selectedImageIndex = idx"
            >
              <img :src="img" :alt="`${product.name} ${idx + 1}`" class="h-full w-full object-contain">
            </button>
          </div>
        </div>

        <!-- Bilgiler ve Seçimler -->
        <div class="space-y-5 md:col-span-6">
          <div class="space-y-2 border-b border-[var(--color-border-subtle)] pb-4">
            <p class="text-[11px] uppercase tracking-wider text-[var(--color-text-secondary)]">
              SKU: {{ activeVariant?.sku || product.sku }}
            </p>
            <h1 class="text-2xl font-bold uppercase tracking-wide text-white">
              {{ product.name }}
            </h1>
            <div class="flex items-baseline gap-3 pt-1">
              <span class="text-2xl font-bold tabular-nums text-[var(--color-brand-primary-text)]">
                {{ formatPrice(effectivePrice) }}
              </span>
              <span
                v-if="hasDiscount"
                class="text-sm tabular-nums text-[var(--color-text-muted)] line-through"
              >
                {{ formatPrice(product.price) }}
              </span>
            </div>
          </div>

          <p v-if="product.shortDescription || product.description" class="text-sm leading-relaxed text-[#d4d4d4]">
            {{ product.description || product.shortDescription }}
          </p>

          <!-- Beden / Varyant -->
          <div class="space-y-2">
            <p class="text-xs font-semibold uppercase tracking-wide text-[#e5e5e5]">
              Beden / Seçenek: <span class="text-white">{{ selectedSize }}</span>
            </p>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="sz in availableSizes"
                :key="sz"
                type="button"
                class="min-w-[48px] border px-3 py-1.5 text-xs font-medium transition-colors"
                :class="
                  selectedSize === sz
                    ? 'border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] text-white'
                    : 'border-[var(--color-border-subtle)] bg-[#1f1f1f] text-[#d4d4d4] hover:text-white'
                "
                @click="selectedSize = sz"
              >
                {{ sz }}
              </button>
            </div>
          </div>

          <!-- Adet ve Aksiyonlar -->
          <div class="flex flex-wrap items-center gap-3 pt-2">
            <div class="flex items-center border border-[var(--color-border-subtle)] bg-[#1a1a1a]">
              <button
                type="button"
                aria-label="Adet azalt"
                class="h-10 w-9 text-sm text-white hover:bg-[#2a2a2a]"
                @click="quantity = Math.max(1, quantity - 1)"
              >
                -
              </button>
              <span class="w-10 text-center text-sm tabular-nums text-white">{{ quantity }}</span>
              <button
                type="button"
                aria-label="Adet artır"
                class="h-10 w-9 text-sm text-white hover:bg-[#2a2a2a]"
                @click="quantity = Math.min(maxStock, quantity + 1)"
              >
                +
              </button>
            </div>

            <button
              type="button"
              :disabled="!product.inStock"
              class="flex-1 bg-[var(--color-brand-primary)] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[var(--color-brand-primary-dark)] disabled:cursor-not-allowed disabled:opacity-50"
              @click="handleAddToCart"
            >
              {{ product.inStock ? 'Sepete Ekle' : 'Stokta Yok' }}
            </button>

            <button
              type="button"
              aria-label="Favorilere ekle"
              class="flex h-10 w-10 items-center justify-center border border-[var(--color-border-subtle)] bg-[#1f1f1f] text-white transition-colors hover:border-[var(--color-brand-primary)]"
              @click="handleToggleFavorite"
            >
              <AtomsBaseIcon
                name="heart"
                :size="18"
                :class="favoritesStore.isFavorite(product.id) ? 'text-[var(--color-brand-primary-text)]' : ''"
              />
            </button>
          </div>

          <p v-if="addedFeedback" class="text-xs text-emerald-400" role="status">
            {{ addedFeedback }}
          </p>
        </div>
      </div>

      <!-- Benzer Ürünler -->
      <OrganismsProductCarousel
        v-if="relatedProducts.length > 0"
        title="Benzer Ürünler"
        :products="relatedProducts"
        @toggle-favorite="handleRelatedToggleFavorite"
        @quick-view="uiStore.openQuickView($event)"
      />
    </div>
  </div>
</template>
