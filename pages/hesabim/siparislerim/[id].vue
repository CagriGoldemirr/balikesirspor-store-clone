<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useOrders } from '~/composables/useOrders'
import type { Order, OrderStatus } from '~/types/cart'
import { formatDate, formatPrice } from '~/utils/format'

definePageMeta({
  layout: 'account',
  middleware: 'auth'
})

useSeoMeta({
  title: 'Sipariş Detayı | Balıkesirspor Store'
})

const route = useRoute()
const { loading, loadOrders, getOrderById } = useOrders()
const order = ref<Order | null>(null)
const checked = ref(false)

const orderId = computed(() => {
  const raw = route.params.id
  return Array.isArray(raw) ? (raw[0] ?? '') : (raw ?? '')
})

const statusLabels: Record<OrderStatus, string> = {
  hazirlaniyor: 'Hazırlanıyor',
  kargoda: 'Kargoda',
  teslim_edildi: 'Teslim Edildi',
  iptal: 'İptal Edildi'
}

onMounted(async () => {
  await loadOrders()
  order.value = getOrderById(orderId.value)
  checked.value = true
})
</script>

<template>
  <div class="border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-6">
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-3">
      <h1 class="text-lg font-bold text-white">Sipariş Detayı</h1>
      <NuxtLink to="/hesabim/siparislerim" class="text-xs text-[var(--color-brand-primary-text)] hover:underline">
        ← Siparişlerime Dön
      </NuxtLink>
    </div>

    <AtomsBaseSkeleton v-if="loading && !checked" height="160px" />

    <div v-else-if="order" class="space-y-5">
      <div class="grid gap-4 text-xs sm:grid-cols-2">
        <div class="border border-[var(--color-border-subtle)] bg-black/20 p-4 space-y-1">
          <p class="font-semibold text-white">Sipariş Bilgileri</p>
          <p class="text-[#d4d4d4]">No: <span class="tabular-nums">{{ order.orderNumber }}</span></p>
          <p class="text-[#d4d4d4]">Tarih: {{ formatDate(order.createdAt) }}</p>
          <p class="text-[#d4d4d4]">Durum: {{ statusLabels[order.status] }}</p>
          <p class="text-[#d4d4d4]">Ödeme: {{ order.paymentMethod === 'havale' ? 'Havale / EFT' : 'Kredi Kartı (Demo)' }}</p>
        </div>

        <div class="border border-[var(--color-border-subtle)] bg-black/20 p-4 space-y-1">
          <p class="font-semibold text-white">Teslimat Adresi</p>
          <p class="text-[#d4d4d4]">{{ order.shippingAddress.fullName }} ({{ order.shippingAddress.title }})</p>
          <p class="text-[#d4d4d4]">{{ order.shippingAddress.addressLine }}</p>
          <p class="text-[#d4d4d4]">{{ order.shippingAddress.district }} / {{ order.shippingAddress.city }} {{ order.shippingAddress.postalCode }}</p>
          <p class="text-[#d4d4d4]">Tel: {{ order.shippingAddress.phone }}</p>
        </div>
      </div>

      <ul class="divide-y divide-[var(--color-border-subtle)] border border-[var(--color-border-subtle)] bg-black/20">
        <li
          v-for="item in order.items"
          :key="`${item.productId}-${item.size}`"
          class="flex items-center gap-3 p-3"
        >
          <img :src="item.image" :alt="item.name" class="h-12 w-12 shrink-0 bg-white object-contain p-0.5">
          <div class="min-w-0 flex-1 text-xs">
            <p class="truncate font-semibold text-white">{{ item.name }}</p>
            <p class="text-[var(--color-text-muted)]">Beden: {{ item.size }} · {{ item.quantity }} × {{ formatPrice(item.unitPrice) }}</p>
          </div>
          <span class="shrink-0 text-sm font-bold tabular-nums text-white">{{ formatPrice(item.lineTotal) }}</span>
        </li>
      </ul>

      <div class="space-y-1 text-right text-sm">
        <p class="text-[var(--color-text-secondary)]">Ara Toplam: <span class="tabular-nums">{{ formatPrice(order.subtotal) }}</span></p>
        <p v-if="order.discountTotal > 0" class="text-emerald-400">İndirim: -<span class="tabular-nums">{{ formatPrice(order.discountTotal) }}</span></p>
        <p class="text-[var(--color-text-secondary)]">Kargo: <span class="tabular-nums">{{ order.shippingCost === 0 ? 'Ücretsiz' : formatPrice(order.shippingCost) }}</span></p>
        <p class="pt-1 text-base font-bold text-white">Toplam: <span class="tabular-nums">{{ formatPrice(order.total) }}</span></p>
      </div>
    </div>

    <MoleculesEmptyState v-else title="Sipariş bulunamadı" />
  </div>
</template>
