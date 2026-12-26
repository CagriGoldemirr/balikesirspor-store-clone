<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'
import type { Product, ProductSize } from '~/types/catalog'
import { formatPrice } from '~/utils/format'

interface Props {
  product: Product | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const cartStore = useCartStore()
const favoritesStore = useFavoritesStore()

const selectedSize = ref<ProductSize | 'Standart'>('Standart')
const quantity = ref(1)
const feedbackMessage = ref('')
const feedbackError = ref(false)

watch(
  () => props.product,
  (product) => {
    feedbackMessage.value = ''
    feedbackError.value = false
    quantity.value = 1
    if (!product) {
      return
    }
    const firstAvailable =
      product.variants.find((v) => v.stock > 0) ?? product.variants[0]
    selectedSize.value = firstAvailable?.size ?? 'Standart'
  },
  { immediate: true }
)

const activeVariant = computed(() =>
  props.product?.variants.find((v) => v.size === selectedSize.value) ?? null
)

const maxQuantity = computed(() => {
  if (!props.product) {
    return 1
  }
  if (activeVariant.value) {
    return Math.max(1, activeVariant.value.stock)
  }
  return props.product.inStock ? 99 : 0
})

const canAddToCart = computed(() => {
  if (!props.product) {
    return false
  }
  if (activeVariant.value) {
    return activeVariant.value.stock > 0
  }
  return props.product.inStock
})

const isFavorite = computed(() =>
  props.product ? favoritesStore.isFavorite(props.product.id) : false
)

const hasDiscount = computed(
  () =>
    props.product !== null &&
    props.product.discountPrice !== null &&
    props.product.discountPrice < props.product.price
)

function decreaseQty(): void {
  if (quantity.value > 1) {
    quantity.value -= 1
  }
}

function increaseQty(): void {
  if (quantity.value < maxQuantity.value) {
    quantity.value += 1
  }
}

function handleAddToCart(): void {
  if (!props.product) {
    return
  }
  const ok = cartStore.addItem(props.product, selectedSize.value, quantity.value)
  if (ok) {
    feedbackError.value = false
    feedbackMessage.value = 'Ürün sepetinize eklendi.'
  } else {
    feedbackError.value = true
    feedbackMessage.value = 'Bu ürün şu anda stokta bulunmuyor.'
  }
}

function handleToggleFavorite(): void {
  if (!props.product) {
    return
  }
  const added = favoritesStore.toggle(props.product)
  feedbackError.value = false
  feedbackMessage.value = added
    ? 'Beğendiklerinize eklendi.'
    : 'Beğendiklerinizden çıkarıldı.'
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && props.product) {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.product"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Ürün Detayı"
      @click.self="emit('close')"
    >
      <div class="relative w-full max-w-[680px] border border-[var(--color-border-subtle)] bg-[#242424] shadow-2xl">
        <div class="flex items-center justify-between border-b border-[var(--color-border-subtle)] px-5 py-3">
          <h3 class="text-[14px] font-semibold text-white">Ürün Detayı</h3>
          <button
            type="button"
            aria-label="Kapat"
            class="flex h-7 w-7 items-center justify-center text-[#4b5563] transition-colors hover:text-[#111827]"
            @click="emit('close')"
          >
            <AtomsBaseIcon name="close" :size="18" />
          </button>
        </div>

        <div class="grid gap-5 p-5 sm:grid-cols-2">
          <div class="relative aspect-square w-full overflow-hidden bg-white p-2">
            <img
              :src="props.product.images[0] ?? '/images/placeholders/formalar.svg'"
              :alt="props.product.name"
              class="h-full w-full object-contain"
            >
          </div>

          <div class="flex flex-col">
            <p class="text-[11px] text-[#9e9e9e]">
              Ürün Kodu: {{ activeVariant?.sku ?? props.product.sku }}
            </p>
            <h4 class="mt-1 text-[17px] font-semibold uppercase leading-snug text-white">
              {{ props.product.name }}
            </h4>

            <div class="mt-3 flex items-baseline gap-2.5">
              <span
                v-if="hasDiscount"
                class="text-xs text-[#9e9e9e] line-through tabular-nums"
              >
                {{ formatPrice(props.product.price) }}
              </span>
              <span class="text-[20px] font-bold text-white tabular-nums">
                {{
                  formatPrice(
                    hasDiscount && props.product.discountPrice !== null
                      ? props.product.discountPrice
                      : props.product.price
                  )
                }}
              </span>
            </div>

            <p
              class="mt-2 text-[12px]"
              :class="canAddToCart ? 'text-[#4ade80]' : 'text-[#f87171]'"
            >
              {{ canAddToCart ? 'Stokta Var' : 'Tükendi' }}
            </p>

            <!-- Beden / Varyant seçimi -->
            <div v-if="props.product.variants.length > 0" class="mt-4">
              <p class="mb-2 text-[12px] font-medium text-[#374151]">Beden</p>
              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="variant in props.product.variants"
                  :key="variant.sku"
                  type="button"
                  :class="[
                    'min-w-[40px] border px-2.5 py-1 text-[11px] font-medium transition-colors',
                    selectedSize === variant.size
                      ? 'border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] text-white'
                      : 'border-[#444444] bg-[#2a2a2a] text-[#374151] hover:border-[#666]',
                    variant.stock <= 0 ? 'opacity-45' : ''
                  ]"
                  @click="selectedSize = variant.size; quantity = 1"
                >
                  {{ variant.size }}
                </button>
              </div>
            </div>

            <!-- Miktar + Aksiyonlar -->
            <div class="mt-5 flex items-center gap-2">
              <div class="inline-flex h-9 items-center border border-[#3a3a3a] bg-[var(--color-surface-page)]">
                <button
                  type="button"
                  aria-label="Adet azalt"
                  class="flex h-full w-8 items-center justify-center text-[#374151] hover:text-[#111827] disabled:opacity-40"
                  :disabled="quantity <= 1 || !canAddToCart"
                  @click="decreaseQty"
                >
                  −
                </button>
                <span class="w-8 text-center text-[13px] font-medium text-white tabular-nums">
                  {{ quantity }}
                </span>
                <button
                  type="button"
                  aria-label="Adet artır"
                  class="flex h-full w-8 items-center justify-center text-[#374151] hover:text-[#111827] disabled:opacity-40"
                  :disabled="quantity >= maxQuantity || !canAddToCart"
                  @click="increaseQty"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                :disabled="!canAddToCart"
                class="flex h-9 flex-1 items-center justify-center bg-[var(--color-brand-primary)] px-4 text-[12px] font-semibold text-white transition-colors hover:bg-[var(--color-brand-primary-dark)] disabled:cursor-not-allowed disabled:opacity-50"
                @click="handleAddToCart"
              >
                Sepete Ekle
              </button>

              <button
                type="button"
                :aria-label="isFavorite ? 'Beğenilerden çıkar' : 'Beğendiklerime ekle'"
                class="flex h-9 w-9 shrink-0 items-center justify-center border border-[#444444] bg-[#2a2a2a] text-white transition-colors hover:border-[var(--color-brand-primary)]"
                @click="handleToggleFavorite"
              >
                <AtomsBaseIcon
                  :name="isFavorite ? 'heart-filled' : 'heart'"
                  :size="16"
                  :class="isFavorite ? 'text-[var(--color-brand-primary-text)]' : 'text-white'"
                />
              </button>
            </div>

            <div
              v-if="feedbackMessage"
              class="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px]"
              :class="feedbackError ? 'text-[#f87171]' : 'text-[#86efac]'"
            >
              <span>{{ feedbackMessage }}</span>
              <NuxtLink
                v-if="!feedbackError && feedbackMessage.includes('sepet')"
                to="/sepet"
                class="underline hover:text-[#111827]"
                @click="emit('close')"
              >
                Sepete Git
              </NuxtLink>
            </div>

            <div class="mt-auto pt-4">
              <NuxtLink
                :to="`/urun/${props.product.slug}`"
                class="text-[12px] text-[#4b5563] underline transition-colors hover:text-[#111827]"
                @click="emit('close')"
              >
                Ürün sayfasına git →
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
