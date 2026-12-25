<script setup lang="ts">
import { computed } from 'vue'
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const isNotFound = computed(() => props.error?.statusCode === 404)

useSeoMeta({
  title: () =>
    isNotFound.value
      ? '404 - Sayfa Bulunamadı | Balıkesirspor Store'
      : 'Bir Hata Oluştu | Balıkesirspor Store'
})

function handleGoHome(): void {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-[var(--color-surface-page)] px-4 text-center text-[var(--color-text-primary)]">
    <div class="w-full max-w-md space-y-5 border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-8">
      <p class="text-5xl font-black tabular-nums text-[var(--color-brand-primary-text)]">
        {{ props.error?.statusCode || 500 }}
      </p>
      <h1 class="text-xl font-bold text-white">
        {{ isNotFound ? 'Aradığınız Sayfa Bulunamadı' : 'Beklenmeyen Bir Hata Oluştu' }}
      </h1>
      <p class="text-sm text-[var(--color-text-secondary)]">
        {{
          isNotFound
            ? 'Bağlantı değişmiş, kaldırılmış veya yanlış yazılmış olabilir.'
            : (props.error?.statusMessage || 'Lütfen daha sonra tekrar deneyin.')
        }}
      </p>
      <div class="flex flex-wrap justify-center gap-3 pt-2">
        <button
          type="button"
          class="bg-[var(--color-brand-primary)] px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:bg-[var(--color-brand-primary-dark)]"
          @click="handleGoHome"
        >
          Ana Sayfaya Dön
        </button>
        <NuxtLink
          to="/arama"
          class="border border-[#444] bg-[#222] px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-[#e5e5e5] transition-colors hover:text-white"
        >
          Ürün Ara
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
