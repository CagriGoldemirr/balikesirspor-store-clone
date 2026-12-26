<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useOrders } from '~/composables/useOrders'
import type { Order } from '~/types/cart'
import { formatDate, formatPrice } from '~/utils/format'

definePageMeta({
  layout: 'checkout'
})

useSeoMeta({
  title: 'Sipariş Onayı | Balıkesirspor Store'
})

const route = useRoute()
const { loadOrders, getOrderByNumber } = useOrders()
const order = ref<Order | null>(null)
const checked = ref(false)

const orderNo = computed(() => {
  const raw = route.params.orderNo
  return Array.isArray(raw) ? (raw[0] ?? '') : (raw ?? '')
})

onMounted(async () => {
  await loadOrders()
  order.value = getOrderByNumber(orderNo.value)
  checked.value = true
})
</script>

<template>
  <div class="site-container py-10">
    <div class="mx-auto max-w-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-6 sm:p-8">
      <div class="mb-6 flex flex-col items-center text-center">
        <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-700/30 text-emerald-400">
          <AtomsBaseIcon name="check" :size="24" />
        </div>
        <h1 class="text-2xl font-bold text-white">Siparişiniz Alındı</h1>
        <p class="mt-2 text-sm text-[var(--color-text-secondary)]">
          Sipariş numaranız: <strong class="tabular-nums text-white">{{ orderNo }}</strong>
        </p>
        <p class="mt-1 text-xs text-[var(--color-text-muted)]">
          Eğitim amaçlı demo sipariştir; gerçek tahsilat veya gönderim yapılmaz.
        </p>
      </div>

      <div v-if="order" class="space-y-4 border-t border-[var(--color-border-subtle)] pt-5 text-xs">
        <div class="flex flex-wrap justify-between gap-2 text-[#374151]">
          <span>Sipariş Tarihi: <strong>{{ formatDate(order.createdAt) }}</strong></span>
          <span>Ödeme: <strong>{{ order.paymentMethod === 'havale' ? 'Havale / EFT' : 'Kredi Kartı (Demo)' }}</strong></span>
        </div>

        <ul class="divide-y divide-[var(--color-border-subtle)] border border-[var(--color-border-subtle)] bg-black/20">
          <li v-for="item in order.items" :key="`${item.productId}-${item.size}`" class="flex items-center justify-between gap-3 p-3">
            <div class="min-w-0">
              <p class="truncate font-medium text-white">{{ item.name }}</p>
              <p class="text-[var(--color-text-muted)]">Beden: {{ item.size }} · Adet: {{ item.quantity }}</p>
            </div>
            <span class="shrink-0 tabular-nums font-semibold text-white">{{ formatPrice(item.lineTotal) }}</span>
          </li>
        </ul>

        <div class="space-y-1 text-right text-sm">
          <p class="text-[var(--color-text-secondary)]">Ara Toplam: <span class="tabular-nums">{{ formatPrice(order.subtotal) }}</span></p>
          <p v-if="order.discountTotal > 0" class="text-emerald-400">İndirim: -<span class="tabular-nums">{{ formatPrice(order.discountTotal) }}</span></p>
          <p class="text-[var(--color-text-secondary)]">Kargo: <span class="tabular-nums">{{ order.shippingCost === 0 ? 'Ücretsiz' : formatPrice(order.shippingCost) }}</span></p>
          <p class="pt-1 text-base font-bold text-white">Toplam: <span class="tabular-nums">{{ formatPrice(order.total) }}</span></p>
        </div>
      </div>

      <p v-else-if="checked" class="border-t border-[var(--color-border-subtle)] pt-4 text-center text-xs text-[var(--color-text-muted)]">
        Bu numaraya ait sipariş özeti cihazda/hesapta bulunamadı.
      </p>

      <div class="mt-7 flex flex-wrap justify-center gap-3">
        <NuxtLink
          to="/hesabim/siparislerim"
          class="bg-[var(--color-brand-primary)] px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-white hover:bg-[var(--color-brand-primary-dark)]"
        >
          Siparişlerim
        </NuxtLink>
        <NuxtLink
          to="/"
          class="border border-[#4a4a4a] bg-[#222222] px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-[#1f2937] hover:text-[#111827]"
        >
          Alışverişe Devam Et
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
