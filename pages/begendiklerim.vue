<script setup lang="ts">
import { onMounted } from 'vue'
import { useFavoritesStore } from '~/stores/favorites'
import { formatPrice } from '~/utils/format'

definePageMeta({
  alias: ['/hesabim/favoriler']
})

useSeoMeta({
  title: 'Beğendiklerim | Balıkesirspor Store',
  description: 'Beğendiğiniz Balıkesirspor lisanslı ürünleri listesi.'
})

const favoritesStore = useFavoritesStore()

onMounted(() => {
  favoritesStore.hydrate()
})
</script>

<template>
  <div class="site-container pb-10 pt-5">
    <!-- Breadcrumb: ev ikonu > Beğendiklerim -->
    <nav aria-label="Sayfa konumu" class="mb-1.5 flex items-center gap-2 text-[12px] text-[#4b5563]">
      <NuxtLink to="/" aria-label="Anasayfa" class="transition-colors hover:text-[#111827]">
        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 3.172 3 11.2V20a1 1 0 0 0 1 1h5.5v-6h5v6H20a1 1 0 0 0 1-1v-8.8L12 3.172Z" />
        </svg>
      </NuxtLink>
      <span aria-hidden="true" class="text-[#7a7a7a]">&gt;</span>
      <span class="text-[#374151]">Beğendiklerim</span>
    </nav>

    <h1 class="mb-5 text-[22px] font-semibold text-[#111827]">
      Beğendiklerim
    </h1>

    <!-- İlk yüklemede hidrasyon uyarısı olmaması için -->
    <div v-if="!favoritesStore.hydrated" class="h-14 w-full animate-pulse border border-[var(--color-border-subtle)] bg-[#262626]" />

    <!-- Boş durum -->
    <div v-else-if="favoritesStore.items.length === 0" class="space-y-4">
      <div class="w-full border border-[#6e6320] bg-[#4d4516] px-4 py-3 text-[12px] text-[#f3eec6]">
        Henüz beğendiğiniz ürün bulunmuyor!
      </div>
      <NuxtLink
        to="/"
        class="inline-flex items-center justify-center rounded-[2px] bg-[#239b43] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1e8539]"
      >
        Alışverişe Devam Et
      </NuxtLink>
    </div>

    <!-- Dolu tablo -->
    <div
      v-else
      class="overflow-x-auto border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]"
    >
      <table class="w-full min-w-[600px] border-collapse text-left">
        <thead>
          <tr class="border-b border-[var(--color-border-subtle)] text-[12px] font-semibold text-[#1f2937]">
            <th class="w-[100px] px-4 py-3.5">Görsel</th>
            <th class="px-4 py-3.5">Ürün</th>
            <th class="w-[130px] px-4 py-3.5 text-right">Fiyat</th>
            <th class="w-[150px] px-4 py-3.5">Stok Durumu</th>
            <th class="w-[56px] px-3 py-3.5 text-center" aria-label="Kaldır" />
          </tr>
        </thead>
        <tbody class="divide-y divide-[var(--color-border-subtle)]">
          <tr
            v-for="product in favoritesStore.items"
            :key="product.id"
            class="transition-colors hover:bg-[#272727]"
          >
            <td class="px-4 py-3.5">
              <NuxtLink
                :to="`/urun/${product.slug}`"
                class="flex h-[68px] w-[68px] items-center justify-center bg-white p-0.5"
              >
                <img
                  :src="product.images[0] ?? '/images/placeholders/formalar.svg'"
                  :alt="product.name"
                  class="h-full w-full object-contain"
                >
              </NuxtLink>
            </td>
            <td class="px-4 py-3.5 text-[12px] font-medium uppercase text-[#1f2937]">
              <NuxtLink :to="`/urun/${product.slug}`" class="hover:text-[#111827]">
                {{ product.name }}
              </NuxtLink>
            </td>
            <td class="px-4 py-3.5 text-right text-[12px] text-[#1f2937] tabular-nums">
              {{ formatPrice(product.discountPrice ?? product.price) }}
            </td>
            <td class="px-4 py-3.5 text-[12px] text-[#1f2937]">
              {{ product.inStock ? 'Stokta Var' : 'Tükendi' }}
            </td>
            <td class="px-3 py-3.5 text-center">
              <button
                type="button"
                aria-label="Beğenilerden kaldır"
                class="inline-flex h-7 w-7 items-center justify-center text-[#374151] transition-colors hover:text-[#111827]"
                @click="favoritesStore.remove(product.id)"
              >
                <AtomsBaseIcon name="close" :size="15" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
