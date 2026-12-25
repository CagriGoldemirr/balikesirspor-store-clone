<script setup lang="ts">
import { ref } from 'vue'

useSeoMeta({
  title: 'Şifremi Unuttum | Balıkesirspor Store',
  description: 'Balıkesirspor Store şifre sıfırlama bağlantısı talep edin.'
})

const email = ref('')
const errorMessage = ref('')
const sent = ref(false)

function handleSubmit(): void {
  errorMessage.value = ''
  sent.value = false

  const trimmed = email.value.trim()
  if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    errorMessage.value = 'Lütfen geçerli bir e-posta adresi girin.'
    return
  }

  sent.value = true
}
</script>

<template>
  <div class="site-container pb-14 pt-5">
    <nav aria-label="Sayfa konumu" class="mb-4 flex items-center gap-2 text-[12px] text-[#bdbdbd]">
      <NuxtLink to="/" aria-label="Anasayfa" class="transition-colors hover:text-white">
        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 3.172 3 11.2V20a1 1 0 0 0 1 1h5.5v-6h5v6H20a1 1 0 0 0 1-1v-8.8L12 3.172Z" />
        </svg>
      </NuxtLink>
      <span aria-hidden="true" class="text-[var(--color-text-muted)]">&gt;</span>
      <span class="text-[#cfcfcf]">Şifremi Unuttum</span>
    </nav>

    <div class="w-full max-w-[440px] border border-[#333333] bg-[var(--color-surface-card)] px-6 py-7 sm:px-8 sm:py-8">
      <h1 class="mb-3 text-[24px] font-medium text-[#d8d8d8]">
        Şifremi Unuttum
      </h1>
      <p class="mb-5 text-[13px] leading-relaxed text-[#bdbdbd]">
        Kayıtlı e-posta adresinizi girin; şifre sıfırlama bağlantısı adresinize gönderilsin.
      </p>

      <div
        v-if="sent"
        class="mb-5 border border-[#5f8d38] bg-[#4f772d] px-4 py-3 text-[12px] text-[#eef6e3]"
      >
        Eğer <strong class="font-semibold">{{ email }}</strong> sistemde kayıtlıysa şifre sıfırlama bağlantısı gönderildi (demo simülasyon).
      </div>

      <form class="space-y-5" novalidate @submit.prevent="handleSubmit">
        <div>
          <label for="reset-email" class="mb-1.5 block text-[13px] text-[#cfcfcf]">
            E-Posta Adresiniz
          </label>
          <input
            id="reset-email"
            v-model="email"
            type="email"
            autocomplete="email"
            class="h-10 w-full border border-[#3a3a3a] bg-[#1f1f1f] px-3 text-[13px] text-[#f3f3f3] focus:border-[#6a6a6a] focus:outline-none"
          >
        </div>

        <p v-if="errorMessage" role="alert" class="text-[12px] text-[#f87171]">
          {{ errorMessage }}
        </p>

        <div class="pt-2 text-center">
          <button
            type="submit"
            class="inline-flex min-w-[116px] items-center justify-center rounded-[2px] bg-[var(--color-brand-primary)] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[var(--color-brand-primary-dark)]"
          >
            Gönder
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
