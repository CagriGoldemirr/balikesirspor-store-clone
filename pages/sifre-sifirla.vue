<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '~/stores/auth'

useSeoMeta({
  title: 'Şifremi Unuttum | Balıkesirspor Store',
  description: 'Balıkesirspor Store şifre sıfırlama bağlantısı talep edin.'
})

const authStore = useAuthStore()

const email = ref('')
const errorMessage = ref('')
const successMessage = ref('')
const submitting = ref(false)

async function handleSubmit(): Promise<void> {
  errorMessage.value = ''
  successMessage.value = ''

  const trimmed = email.value.trim()
  if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    errorMessage.value = 'Lütfen geçerli bir e-posta adresi girin.'
    return
  }

  submitting.value = true
  try {
    const result = await authStore.resetPassword(trimmed)
    if (!result.ok) {
      errorMessage.value = result.message
      return
    }
    successMessage.value = result.message
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="site-container pb-14 pt-5">
    <nav aria-label="Sayfa konumu" class="mb-4 flex items-center gap-2 text-[12px] text-[#4b5563]">
      <NuxtLink to="/" aria-label="Anasayfa" class="transition-colors hover:text-[#111827]">
        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 3.172 3 11.2V20a1 1 0 0 0 1 1h5.5v-6h5v6H20a1 1 0 0 0 1-1v-8.8L12 3.172Z" />
        </svg>
      </NuxtLink>
      <span aria-hidden="true" class="text-[var(--color-text-muted)]">&gt;</span>
      <span class="text-[#374151]">Şifremi Unuttum</span>
    </nav>

    <div class="w-full max-w-[490px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-6 py-7 sm:px-8 sm:py-8">
      <h1 class="mb-3 text-[24px] font-medium text-[#1f2937]">
        Şifremi Unuttum
      </h1>
      <p class="mb-5 text-[13px] leading-relaxed text-[#4b5563]">
        Kayıtlı e-posta adresinizi girin; şifre sıfırlama bağlantısı adresinize gönderilsin.
      </p>

      <div
        v-if="successMessage"
        class="mb-5 border border-[#5f8d38] bg-[#4f772d] px-4 py-3 text-[12px] text-[#eef6e3]"
      >
        {{ successMessage }}
      </div>

      <form class="space-y-5" novalidate @submit.prevent="handleSubmit">
        <div>
          <label for="reset-email" class="mb-1.5 block text-[13px] text-[#374151]">
            E-Posta Adresiniz
          </label>
          <input
            id="reset-email"
            v-model="email"
            type="email"
            autocomplete="email"
            class="h-10 w-full border border-[#3e3e3e] bg-black/20 px-3 text-[13px] text-[#111827] focus:border-[#6a6a6a] focus:outline-none"
          >
        </div>

        <p v-if="errorMessage" role="alert" class="text-[12px] text-[#f87171]">
          {{ errorMessage }}
        </p>

        <div class="pt-2 text-center">
          <button
            type="submit"
            :disabled="submitting"
            class="inline-flex min-w-[116px] items-center justify-center rounded-[2px] bg-[var(--color-brand-primary)] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[var(--color-brand-primary-dark)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {{ submitting ? 'Gönderiliyor...' : 'Gönder' }}
          </button>
        </div>

        <div class="flex items-center justify-between pt-2 text-[13px]">
          <NuxtLink
            to="/giris"
            class="text-[#e11d24] transition-colors hover:text-[#f43f45] hover:underline"
          >
            Giriş Yap
          </NuxtLink>
          <NuxtLink
            to="/kayit"
            class="text-[#e11d24] transition-colors hover:text-[#f43f45] hover:underline"
          >
            Üye Ol
          </NuxtLink>
        </div>
      </form>
    </div>
  </div>
</template>
