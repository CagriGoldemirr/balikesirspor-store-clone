<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useReviews } from '~/composables/useReviews'
import { formatDate } from '~/utils/format'

definePageMeta({
  layout: 'account',
  middleware: 'auth'
})

useSeoMeta({
  title: 'Yorumlarım | Balıkesirspor Store'
})

const { reviews, loading, error, loadUserReviews, deleteReview } = useReviews()
const confirmingId = ref<string | null>(null)

onMounted(() => {
  void loadUserReviews()
})

async function handleConfirmDelete(id: string): Promise<void> {
  await deleteReview(id)
  confirmingId.value = null
}
</script>

<template>
  <div class="border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-6">
    <h1 class="mb-5 border-b border-[var(--color-border-subtle)] pb-3 text-lg font-bold text-white">
      Yorumlarım
    </h1>

    <AtomsBaseAlert v-if="error" variant="warning" :title="error" />

    <div v-else-if="loading" class="space-y-3">
      <AtomsBaseSkeleton v-for="n in 2" :key="n" height="90px" />
    </div>

    <div v-else-if="reviews.length > 0" class="space-y-3">
      <div
        v-for="review in reviews"
        :key="review.id"
        class="border border-[var(--color-border-subtle)] bg-black/20 p-4 text-xs"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="font-bold text-white">{{ review.title || 'Ürün Değerlendirmesi' }}</span>
            <span class="text-amber-400">{{ '★'.repeat(review.rating) }}{{ '☆'.repeat(5 - review.rating) }}</span>
          </div>
          <span class="text-[var(--color-text-muted)]">{{ formatDate(review.createdAt) }}</span>
        </div>

        <p class="mt-2 leading-relaxed text-[#374151]">{{ review.comment }}</p>

        <div class="mt-3 flex items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] pt-2">
          <span class="text-[var(--color-text-muted)]">Ürün ID: #{{ review.productId }}</span>
          <div class="flex items-center gap-2">
            <template v-if="confirmingId === review.id">
              <button type="button" class="font-semibold text-[#f87171] hover:underline" @click="handleConfirmDelete(review.id)">
                Silmeyi Onayla
              </button>
              <button type="button" class="text-[#374151] hover:text-[#111827]" @click="confirmingId = null">
                Vazgeç
              </button>
            </template>
            <button
              v-else
              type="button"
              class="text-[#f87171] hover:underline"
              @click="confirmingId = review.id"
            >
              Sil
            </button>
          </div>
        </div>
      </div>
    </div>

    <MoleculesEmptyState
      v-else
      title="Henüz ürün yorumunuz bulunmuyor"
      description="Ürün detay sayfalarından değerlendirme yazabilirsiniz."
    />
  </div>
</template>
