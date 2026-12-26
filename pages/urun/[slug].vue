<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { API_BASE_URL } from '~/composables/useApi'
import { useReviews } from '~/composables/useReviews'
import { useToast } from '~/composables/useToast'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'
import { useUiStore } from '~/stores/ui'
import type { ApiResponse, Product, ProductSize } from '~/types/catalog'
import { formatPrice } from '~/utils/format'

const route = useRoute()
const cartStore = useCartStore()
const favoritesStore = useFavoritesStore()
const uiStore = useUiStore()
const authStore = useAuthStore()
const toast = useToast()
const { reviews, loadProductReviews, addReview } = useReviews()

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

// Yorum state
const reviewTitle = ref('')
const reviewRating = ref(5)
const reviewComment = ref('')
const reviewError = ref('')
const reviewSubmitting = ref(false)

onMounted(() => {
  authStore.hydrate()
})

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
    if (p && import.meta.client) {
      void loadProductReviews(p.id)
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

async function handleSubmitReview(): Promise<void> {
  reviewError.value = ''
  const p = product.value
  if (!p) return
  if (!authStore.isAuthenticated) {
    reviewError.value = 'Yorum yazmak için lütfen önce giriş yapın.'
    return
  }
  const comment = reviewComment.value.trim()
  if (comment.length < 10) {
    reviewError.value = 'Yorumunuz en az 10 karakter olmalıdır.'
    return
  }
  reviewSubmitting.value = true
  try {
    const ok = await addReview({
      productId: p.id,
      rating: reviewRating.value,
      title: reviewTitle.value.trim() || 'Taraftar Değerlendirmesi',
      comment
    })
    if (!ok) {
      reviewError.value = 'Yorum eklenemedi.'
      return
    }
    reviewTitle.value = ''
    reviewRating.value = 5
    reviewComment.value = ''
    toast.success('Yorumunuz eklendi.')
  } catch (err) {
    reviewError.value = err instanceof Error ? err.message : 'Yorum eklenemedi.'
  } finally {
    reviewSubmitting.value = false
  }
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

          <p v-if="product.shortDescription || product.description" class="text-sm leading-relaxed text-[#374151]">
            {{ product.description || product.shortDescription }}
          </p>

          <!-- Beden / Varyant -->
          <div class="space-y-2">
            <p class="text-xs font-semibold uppercase tracking-wide text-[#1f2937]">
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
                    : 'border-[var(--color-border-subtle)] bg-[#1f1f1f] text-[#374151] hover:text-[#111827]'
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

      <!-- Ürün Yorumları (useReviews) -->
      <section class="space-y-6 border border-[var(--color-border-subtle)] bg-[#161616] p-6">
        <h2 class="text-base font-bold uppercase tracking-wide text-white">
          Ürün Yorumları ({{ reviews.length }})
        </h2>

        <form class="space-y-3 border-b border-[var(--color-border-subtle)] pb-5" @submit.prevent="handleSubmitReview">
          <div class="grid gap-3 sm:grid-cols-2">
            <input
              v-model="reviewTitle"
              type="text"
              placeholder="Yorum Başlığı (opsiyonel)"
              class="h-9 border border-[#3a3a3a] bg-[#1f1f1f] px-3 text-xs text-white placeholder-[#8f8f8f] focus:border-[var(--color-brand-primary)] focus:outline-none"
            >
            <select
              v-model.number="reviewRating"
              class="h-9 border border-[#3a3a3a] bg-[#1f1f1f] px-3 text-xs text-white focus:border-[var(--color-brand-primary)] focus:outline-none"
            >
              <option :value="5">5 Yıldız — Çok İyi</option>
              <option :value="4">4 Yıldız — İyi</option>
              <option :value="3">3 Yıldız — Orta</option>
              <option :value="2">2 Yıldız — Geliştirilebilir</option>
              <option :value="1">1 Yıldız — Kötü</option>
            </select>
          </div>
          <textarea
            v-model="reviewComment"
            rows="3"
            placeholder="Ürün hakkındaki düşüncelerinizi yazın..."
            class="w-full border border-[#3a3a3a] bg-[#1f1f1f] p-3 text-xs text-white placeholder-[#8f8f8f] focus:border-[var(--color-brand-primary)] focus:outline-none"
          />
          <p v-if="!authStore.isAuthenticated" class="text-xs text-[#4b5563]">
            Yorum göndermek için <NuxtLink to="/giris" class="text-[var(--color-brand-primary-text)] underline">giriş yapın</NuxtLink>.
          </p>
          <p v-if="reviewError" class="text-xs text-[#f87171]" role="alert">{{ reviewError }}</p>
          <button
            type="submit"
            :disabled="reviewSubmitting || !authStore.isAuthenticated"
            class="h-9 bg-[var(--color-brand-primary)] px-5 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-brand-primary-dark)] disabled:opacity-50"
          >
            {{ reviewSubmitting ? 'Gönderiliyor...' : 'Yorumu Gönder' }}
          </button>
        </form>

        <ul v-if="reviews.length > 0" class="divide-y divide-[var(--color-border-subtle)]">
          <li v-for="rev in reviews" :key="rev.id" class="py-3.5 first:pt-0">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-sm font-semibold text-white">{{ rev.userName }}</span>
              <span class="text-[11px] text-[#9e9e9e]">{{ rev.createdAt.slice(0, 10) }}</span>
            </div>
            <p class="mt-0.5 text-xs text-[#f59e0b]">
              {{ '★'.repeat(rev.rating) }}{{ '☆'.repeat(5 - rev.rating) }}
            </p>
            <p v-if="rev.title" class="mt-1 text-xs font-semibold text-[#1f2937]">{{ rev.title }}</p>
            <p class="mt-1 text-xs leading-relaxed text-[#374151]">{{ rev.comment }}</p>
          </li>
        </ul>
        <p v-else class="text-xs text-[#9e9e9e]">Bu ürün için henüz yorum yapılmamış.</p>
      </section>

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
