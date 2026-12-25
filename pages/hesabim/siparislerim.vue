<script setup lang="ts">
import { onMounted } from 'vue'
import { useOrders } from '~/composables/useOrders'
import type { OrderStatus } from '~/types/cart'
import { formatDate, formatPrice } from '~/utils/format'

definePageMeta({
  layout: 'account',
  middleware: 'auth'
})

useSeoMeta({
  title: 'Siparişlerim | Balıkesirspor Store'
})

const { orders, loading, error, loadOrders } = useOrders()

const statusLabels: Record<OrderStatus, string> = {
  hazirlaniyor: 'Hazırlanıyor',
  kargoda: 'Kargoda',
  teslim_edildi: 'Teslim Edildi',
  iptal: 'İptal Edildi'
}

onMounted(() => {
  void loadOrders()
})
</script>

<template>
  <div class="border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-6">
    <h1 class="mb-5 border-b border-[var(--color-border-subtle)] pb-3 text-lg font-bold text-white">
      Siparişlerim
    </h1>

    <AtomsBaseAlert v-if="error" variant="warning" :title="error" />

    <div v-else-if="loading" class="space-y-3">
      <AtomsBaseSkeleton v-for="n in 3" :key="n" height="72px" />
    </div>

    <div v-else-if="orders.length > 0" class="space-y-3">
      <div
        v-for="order in orders"
        :key="order.id"
        class="flex flex-wrap items-center justify-between gap-4 border border-[var(--color-border-subtle)] bg-black/20 p-4"
      >
        <div class="space-y-1">
          <p class="text-sm font-bold tabular-nums text-white">{{ order.orderNumber }}</p>
          <p class="text-xs text-[var(--color-text-secondary)]">
            {{ formatDate(order.createdAt) }} · {{ order.items.length }} ürün
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-4">
          <span class="border border-[#3a3a3a] bg-[#202020] px-2.5 py-1 text-[11px] font-medium text-[#e5e5e5]">
            {{ statusLabels[order.status] }}
          </span>
          <span class="text-sm font-bold tabular-nums text-white">
            {{ formatPrice(order.total) }}
          </span>
          <NuxtLink
            :to="`/hesabim/siparislerim/${order.id}`"
            class="text-xs font-semibold text-[var(--color-brand-primary-text)] hover:underline"
          >
            Detay →
          </NuxtLink>
        </div>
      </div>
    </div>

    <MoleculesEmptyState
      v-else
      title="Henüz siparişiniz bulunmuyor"
      description="Alışverişi tamamladığınızda siparişleriniz burada listelenir."
    >
      <template #action>
        <NuxtLink
          to="/kategori/formalar"
          class="inline-flex h-9 items-center justify-center bg-[var(--color-brand-primary)] px-4 text-xs font-medium text-white hover:bg-[var(--color-brand-primary-dark)]"
        >
          Alışverişe Başla
        </NuxtLink>
      </template>
    </MoleculesEmptyState>
  </div>
</template>
