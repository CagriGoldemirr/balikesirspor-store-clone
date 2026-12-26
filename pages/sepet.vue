<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useCartStore } from '~/stores/cart'
import { formatPrice } from '~/utils/format'

definePageMeta({
  alias: ['/sepetim']
})

useSeoMeta({
  title: 'Sepetim | Balıkesirspor Store',
  description: 'Alışveriş sepetinizdeki ürünler, adet güncelleme ve indirim kuponu alanı.'
})

const cartStore = useCartStore()
const couponInput = ref('')
const couponMessage = ref('')
const couponError = ref(false)

onMounted(() => {
  cartStore.hydrate()
})

function handleApplyCoupon(): void {
  const result = cartStore.applyCoupon(couponInput.value)
  couponError.value = !result.ok
  couponMessage.value = result.message
  if (result.ok) {
    couponInput.value = ''
  }
}

function handleRemoveCoupon(): void {
  cartStore.removeCoupon()
  couponMessage.value = ''
  couponError.value = false
}
</script>

<template>
  <div class="site-container pb-10 pt-5">
    <!-- Breadcrumb: ev ikonu > Sepetim -->
    <nav aria-label="Sayfa konumu" class="mb-1.5 flex items-center gap-2 text-[12px] text-[#4b5563]">
      <NuxtLink to="/" aria-label="Anasayfa" class="transition-colors hover:text-[#111827]">
        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 3.172 3 11.2V20a1 1 0 0 0 1 1h5.5v-6h5v6H20a1 1 0 0 0 1-1v-8.8L12 3.172Z" />
        </svg>
      </NuxtLink>
      <span aria-hidden="true" class="text-[#7a7a7a]">&gt;</span>
      <span class="text-[#374151]">Sepetim</span>
    </nav>

    <h1 class="mb-5 text-[22px] font-semibold text-[#111827]">
      Sepetim
    </h1>

    <div v-if="!cartStore.hydrated" class="h-14 w-full animate-pulse border border-[var(--color-border-subtle)] bg-[#262626]" />

    <!-- Boş sepet -->
    <div v-else-if="cartStore.items.length === 0" class="space-y-4">
      <div class="w-full border border-[#6e6320] bg-[#4d4516] px-4 py-3 text-[12px] text-[#f3eec6]">
        Sepetiniz boş!
      </div>
      <NuxtLink
        to="/"
        class="inline-flex items-center justify-center rounded-[2px] bg-[#239b43] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1e8539]"
      >
        Alışverişe Devam Et
      </NuxtLink>
    </div>

    <!-- Dolu sepet -->
    <div v-else class="space-y-5">
      <!-- Yeşil kargo bedava barajı şeridi -->
      <div class="w-full border border-[#5f8d38] bg-[#4f772d] px-4 py-2.5 text-[12px] text-[#eef6e3]">
        <span v-if="cartStore.remainingForFreeShipping > 0">
          Sepetinize {{ formatPrice(cartStore.remainingForFreeShipping) }}'lik ürün daha ekleyin kargo bedava olsun.
        </span>
        <span v-else>
          Tebrikler! Siparişinizde kargo bedava.
        </span>
      </div>

      <!-- Ürün tablosu -->
      <div class="overflow-x-auto border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]">
        <table class="w-full min-w-[660px] border-collapse text-left">
          <thead>
            <tr class="border-b border-[var(--color-border-subtle)] text-[12px] font-semibold text-[#1f2937]">
              <th class="w-[100px] px-4 py-3.5">Görsel</th>
              <th class="px-4 py-3.5">Ürün</th>
              <th class="w-[120px] px-4 py-3.5 text-right">Fiyat</th>
              <th class="w-[140px] px-4 py-3.5 text-center">Miktar</th>
              <th class="w-[130px] px-4 py-3.5 text-right">Toplam</th>
              <th class="w-[52px] px-3 py-3.5 text-center" aria-label="Kaldır" />
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--color-border-subtle)]">
            <tr
              v-for="item in cartStore.items"
              :key="item.key"
              class="transition-colors hover:bg-[#272727]"
            >
              <td class="px-4 py-3.5">
                <NuxtLink
                  :to="`/urun/${item.slug}`"
                  class="flex h-[68px] w-[68px] items-center justify-center bg-white p-0.5"
                >
                  <img
                    :src="item.image"
                    :alt="item.name"
                    class="h-full w-full object-contain"
                  >
                </NuxtLink>
              </td>
              <td class="px-4 py-3.5">
                <NuxtLink
                  :to="`/urun/${item.slug}`"
                  class="text-[12px] font-medium uppercase text-[#1f2937] hover:text-[#111827]"
                >
                  {{ item.name }}
                </NuxtLink>
                <p class="mt-1 text-[11px] text-[#4b5563]">
                  • Beden: {{ item.size }}
                </p>
              </td>
              <td class="px-4 py-3.5 text-right text-[12px] text-[#1f2937] tabular-nums">
                {{ formatPrice(item.discountPrice ?? item.price) }}
              </td>
              <td class="px-4 py-3.5 text-center">
                <div class="inline-flex h-8 items-center border border-[#404040] bg-[var(--color-surface-page)]">
                  <button
                    type="button"
                    aria-label="Miktarı azalt"
                    class="flex h-full w-8 items-center justify-center text-[13px] text-[#374151] transition-colors hover:text-[#111827]"
                    @click="cartStore.updateQuantity(item.key, item.quantity - 1)"
                  >
                    −
                  </button>
                  <span class="w-7 text-center text-[12px] text-[#111827] tabular-nums">
                    {{ item.quantity }}
                  </span>
                  <button
                    type="button"
                    aria-label="Miktarı artır"
                    class="flex h-full w-8 items-center justify-center text-[13px] text-[#374151] transition-colors hover:text-[#111827] disabled:opacity-40"
                    :disabled="item.quantity >= item.maxStock"
                    @click="cartStore.updateQuantity(item.key, item.quantity + 1)"
                  >
                    +
                  </button>
                </div>
              </td>
              <td class="px-4 py-3.5 text-right text-[12px] text-[#1f2937] tabular-nums">
                {{ formatPrice((item.discountPrice ?? item.price) * item.quantity) }}
              </td>
              <td class="px-3 py-3.5 text-center">
                <button
                  type="button"
                  aria-label="Ürünü sepetten çıkar"
                  class="inline-flex h-7 w-7 items-center justify-center text-[#374151] transition-colors hover:text-[#111827]"
                  @click="cartStore.removeItem(item.key)"
                >
                  <AtomsBaseIcon name="close" :size="15" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Kupon kodu ve Alışverişe Devam Et satırı -->
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div class="space-y-1.5">
          <form class="flex flex-wrap items-center gap-2" @submit.prevent="handleApplyCoupon">
            <input
              v-model="couponInput"
              type="text"
              placeholder="İndirim Kuponu Kodu"
              aria-label="İndirim Kuponu Kodu"
              class="h-9 w-[260px] max-w-full border border-[#3d3d3d] bg-[var(--color-surface-input)] px-3 text-[12px] text-[#111827] placeholder-[#808080] focus:border-[var(--color-brand-primary)] focus:outline-none"
            >
            <button
              type="submit"
              class="h-9 bg-[var(--color-brand-primary)] px-5 text-[12px] font-medium text-white transition-colors hover:bg-[var(--color-brand-primary-dark)]"
            >
              Kullan
            </button>
          </form>

          <p
            v-if="couponMessage"
            class="text-[11px]"
            :class="couponError ? 'text-[#f87171]' : 'text-[#86efac]'"
          >
            {{ couponMessage }}
          </p>

          <div
            v-if="cartStore.couponCode"
            class="flex items-center gap-2 text-[11px] text-[#374151]"
          >
            <span>Aktif kupon: <strong class="text-white">{{ cartStore.couponCode }}</strong></span>
            <button
              type="button"
              class="text-[#f87171] underline hover:text-[#fca5a5]"
              @click="handleRemoveCoupon"
            >
              Kaldır
            </button>
          </div>
        </div>

        <NuxtLink
          to="/"
          class="inline-flex h-9 items-center text-[12px] font-medium text-[#374151] transition-colors hover:text-[#111827]"
        >
          Alışverişe Devam Et
        </NuxtLink>
      </div>

      <!-- Sağ alt özet kutusu -->
      <div class="flex justify-end pt-1">
        <div class="w-full border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] sm:w-[320px]">
          <div class="divide-y divide-[var(--color-border-subtle)] text-[12px]">
            <div class="flex items-center justify-between px-4 py-3">
              <span class="text-[#374151]">Ara Toplam</span>
              <span class="text-[#111827] tabular-nums">{{ formatPrice(cartStore.subtotal) }}</span>
            </div>

            <div
              v-if="cartStore.discountAmount > 0"
              class="flex items-center justify-between px-4 py-3"
            >
              <span class="text-[#86efac]">Kupon İndirimi</span>
              <span class="text-[#86efac] tabular-nums">
                -{{ formatPrice(cartStore.discountAmount) }}
              </span>
            </div>

            <div class="flex items-center justify-between px-4 py-3">
              <span class="text-[#374151]">Kargo</span>
              <span class="text-[#111827] tabular-nums">
                {{ cartStore.shippingFee === 0 ? 'Ücretsiz' : formatPrice(cartStore.shippingFee) }}
              </span>
            </div>

            <div class="flex items-center justify-between px-4 py-3 text-[13px] font-semibold">
              <span class="text-white">Genel Toplam</span>
              <span class="text-white tabular-nums">{{ formatPrice(cartStore.grandTotal) }}</span>
            </div>
          </div>

          <div class="border-t border-[var(--color-border-subtle)] p-3">
            <NuxtLink
              to="/odeme"
              class="flex h-10 w-full items-center justify-center bg-[var(--color-brand-primary)] text-[13px] font-semibold text-white transition-colors hover:bg-[var(--color-brand-primary-dark)]"
            >
              Alışverişi Tamamla
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
