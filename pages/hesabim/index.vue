<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useAddresses } from '~/composables/useAddresses'
import { useOrders } from '~/composables/useOrders'
import { useReviews } from '~/composables/useReviews'
import { useAuthStore } from '~/stores/auth'
import { useFavoritesStore } from '~/stores/favorites'
import { formatDate } from '~/utils/format'

definePageMeta({
  layout: 'account',
  middleware: 'auth'
})

useSeoMeta({
  title: 'Profilim | Balıkesirspor Store'
})

const authStore = useAuthStore()
const favoritesStore = useFavoritesStore()
const { orders, loadOrders } = useOrders()
const { addresses, loadAddresses } = useAddresses()
const { reviews, loadUserReviews } = useReviews()

const fullName = ref('')
const saving = ref(false)
const feedback = ref('')
const feedbackError = ref(false)

onMounted(async () => {
  authStore.hydrate()
  favoritesStore.hydrate()
  fullName.value = authStore.user?.fullName ?? ''
  await Promise.all([loadOrders(), loadAddresses(), loadUserReviews()])
})

async function handleSave(): Promise<void> {
  saving.value = true
  feedback.value = ''
  feedbackError.value = false
  try {
    const result = await authStore.updateDisplayName(fullName.value)
    feedbackError.value = !result.ok
    feedback.value = result.message
  } finally {
    saving.value = false
  }
}

async function handleLogout(): Promise<void> {
  await authStore.logout()
  await navigateTo('/giris')
}
</script>

<template>
  <div class="space-y-5">
    <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div class="border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-4">
        <p class="text-[11px] uppercase text-[var(--color-text-muted)]">Siparişler</p>
        <p class="mt-1 text-2xl font-bold tabular-nums text-white">{{ orders.length }}</p>
      </div>
      <div class="border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-4">
        <p class="text-[11px] uppercase text-[var(--color-text-muted)]">Adresler</p>
        <p class="mt-1 text-2xl font-bold tabular-nums text-white">{{ addresses.length }}</p>
      </div>
      <div class="border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-4">
        <p class="text-[11px] uppercase text-[var(--color-text-muted)]">Beğendiklerim</p>
        <p class="mt-1 text-2xl font-bold tabular-nums text-white">{{ favoritesStore.totalCount }}</p>
      </div>
      <div class="border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-4">
        <p class="text-[11px] uppercase text-[var(--color-text-muted)]">Yorumlarım</p>
        <p class="mt-1 text-2xl font-bold tabular-nums text-white">{{ reviews.length }}</p>
      </div>
    </div>

    <div class="border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-6">
      <div class="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-3">
        <h1 class="text-lg font-bold text-white">Profil Bilgilerim</h1>
        <button
          type="button"
          class="border border-[#4a4a4a] bg-[#222222] px-3 py-1.5 text-xs text-[#1f2937] transition-colors hover:border-[var(--color-brand-primary)] hover:text-[#111827]"
          @click="handleLogout"
        >
          Çıkış Yap
        </button>
      </div>

      <form class="max-w-md space-y-4" @submit.prevent="handleSave">
        <div>
          <label for="profile-name" class="mb-1.5 block text-xs text-[#374151]">Ad Soyad</label>
          <input
            id="profile-name"
            v-model="fullName"
            type="text"
            class="h-10 w-full border border-[#3e3e3e] bg-black/20 px-3 text-sm text-white focus:border-[#6a6a6a] focus:outline-none"
          >
        </div>

        <div>
          <label class="mb-1.5 block text-xs text-[#374151]">E-Posta</label>
          <input
            :value="authStore.user?.email"
            type="email"
            disabled
            class="h-10 w-full cursor-not-allowed border border-[#2e2e2e] bg-black/30 px-3 text-sm text-[var(--color-text-muted)]"
          >
        </div>

        <p v-if="authStore.user?.createdAt" class="text-xs text-[var(--color-text-muted)]">
          Üyelik tarihi: {{ formatDate(authStore.user.createdAt) }}
        </p>

        <p
          v-if="feedback"
          class="text-xs"
          :class="feedbackError ? 'text-[#f87171]' : 'text-[#86efac]'"
        >
          {{ feedback }}
        </p>

        <button
          type="submit"
          :disabled="saving"
          class="bg-[var(--color-brand-primary)] px-5 py-2 text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:bg-[var(--color-brand-primary-dark)] disabled:opacity-60"
        >
          {{ saving ? 'Kaydediliyor...' : 'Bilgileri Güncelle' }}
        </button>
      </form>
    </div>
  </div>
</template>
