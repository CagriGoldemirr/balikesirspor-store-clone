<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useAuthStore } from '~/stores/auth'

definePageMeta({
  alias: ['/uyeol']
})

useSeoMeta({
  title: 'Üyeliksiz Alışveriş | Balıkesirspor Store',
  description: 'Balıkesirspor Store yeni üyelik ve alışveriş kaydı.'
})

const authStore = useAuthStore()

const fullName = ref('')
const email = ref('')
const password = ref('')
const passwordConfirm = ref('')
const captchaA = ref(8)
const captchaB = ref(13)
const captchaAnswer = ref('')
const acceptedTerms = ref(false)

const errorMessage = ref('')
const successMessage = ref('')
const submitting = ref(false)

onMounted(() => {
  authStore.hydrate()
})

function refreshCaptcha(): void {
  captchaA.value = Math.floor(Math.random() * 12) + 2
  captchaB.value = Math.floor(Math.random() * 12) + 2
  captchaAnswer.value = ''
}

async function handleSubmit(): Promise<void> {
  errorMessage.value = ''
  successMessage.value = ''

  if (fullName.value.trim().length < 3) {
    errorMessage.value = 'Lütfen adınızı ve soyadınızı eksiksiz girin.'
    return
  }

  const trimmedEmail = email.value.trim()
  if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errorMessage.value = 'Lütfen geçerli bir e-posta adresi girin.'
    return
  }

  if (password.value.length < 6) {
    errorMessage.value = 'Şifreniz en az 6 karakter olmalıdır.'
    return
  }

  if (password.value !== passwordConfirm.value) {
    errorMessage.value = 'Girdiğiniz şifreler birbiriyle eşleşmiyor.'
    return
  }

  const expectedAnswer = captchaA.value + captchaB.value
  if (Number(captchaAnswer.value.trim()) !== expectedAnswer) {
    errorMessage.value = 'Güvenlik sorusu cevabı hatalı. Lütfen tekrar deneyin.'
    refreshCaptcha()
    return
  }

  if (!acceptedTerms.value) {
    errorMessage.value = 'Devam etmek için sözleşme ve aydınlatma metnini onaylamanız gerekir.'
    return
  }

  submitting.value = true
  try {
    const result = await authStore.register(fullName.value, trimmedEmail, password.value)
    if (!result.ok) {
      errorMessage.value = result.message
      refreshCaptcha()
      return
    }

    fullName.value = ''
    email.value = ''
    password.value = ''
    passwordConfirm.value = ''
    captchaAnswer.value = ''
    acceptedTerms.value = false
    successMessage.value = result.message
  } finally {
    submitting.value = false
  }
}

async function handleLogout(): Promise<void> {
  await authStore.logout()
  successMessage.value = ''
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
      <span class="text-[#374151]">Üyeliksiz Alışveriş</span>
    </nav>

    <div class="w-full max-w-[490px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-6 py-7 sm:px-8 sm:py-8">
      <div v-if="authStore.isAuthenticated && authStore.user" class="space-y-4">
        <div class="border border-[#5f8d38] bg-[#4f772d] px-4 py-3 text-[13px] text-[#eef6e3]">
          <strong class="font-semibold">{{ authStore.user.fullName }}</strong> olarak kaydınız tamamlandı ve oturumunuz açıldı.
        </div>
        <p v-if="successMessage" class="text-[12px] text-[#86efac]">
          {{ successMessage }}
        </p>
        <div class="flex flex-wrap items-center gap-3">
          <NuxtLink
            to="/hesabim"
            class="inline-flex items-center justify-center rounded-[2px] bg-[var(--color-brand-primary)] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[var(--color-brand-primary-dark)]"
          >
            Hesabıma Git
          </NuxtLink>
          <NuxtLink
            to="/"
            class="inline-flex items-center justify-center rounded-[2px] border border-[#4a4a4a] bg-[var(--color-surface-button-muted)] px-5 py-2.5 text-[13px] text-[#1f2937] transition-colors hover:border-[#6a6a6a] hover:text-[#111827]"
          >
            Alışverişe Dön
          </NuxtLink>
          <button
            type="button"
            class="inline-flex items-center justify-center rounded-[2px] border border-[#4a4a4a] bg-[var(--color-surface-button-muted)] px-5 py-2.5 text-[13px] text-[#1f2937] transition-colors hover:border-[#6a6a6a] hover:text-[#111827]"
            @click="handleLogout"
          >
            Çıkış Yap
          </button>
        </div>
      </div>

      <form v-else class="space-y-5" novalidate @submit.prevent="handleSubmit">
        <div>
          <label for="register-fullname" class="mb-1.5 block text-[13px] text-[#374151]">
            Adınız Soyadınız
          </label>
          <input
            id="register-fullname"
            v-model="fullName"
            type="text"
            autocomplete="name"
            class="h-10 w-full border border-[#3e3e3e] bg-black/20 px-3 text-[13px] text-[#111827] focus:border-[#6a6a6a] focus:outline-none"
          >
        </div>

        <div>
          <label for="register-email" class="mb-1.5 block text-[13px] text-[#374151]">
            E-Posta Adresiniz
          </label>
          <input
            id="register-email"
            v-model="email"
            type="email"
            autocomplete="email"
            class="h-10 w-full border border-[#3e3e3e] bg-black/20 px-3 text-[13px] text-[#111827] focus:border-[#6a6a6a] focus:outline-none"
          >
        </div>

        <div>
          <label for="register-password" class="mb-1.5 block text-[13px] text-[#374151]">
            Şifreniz
          </label>
          <input
            id="register-password"
            v-model="password"
            type="password"
            autocomplete="new-password"
            class="h-10 w-full border border-[#3e3e3e] bg-black/20 px-3 text-[13px] text-[#111827] focus:border-[#6a6a6a] focus:outline-none"
          >
        </div>

        <div>
          <label for="register-password-confirm" class="mb-1.5 block text-[13px] text-[#374151]">
            Şifreniz (Tekrar)
          </label>
          <input
            id="register-password-confirm"
            v-model="passwordConfirm"
            type="password"
            autocomplete="new-password"
            class="h-10 w-full border border-[#3e3e3e] bg-black/20 px-3 text-[13px] text-[#111827] focus:border-[#6a6a6a] focus:outline-none"
          >
        </div>

        <div>
          <div class="mb-1.5 flex items-center justify-between gap-2">
            <label for="register-captcha" class="text-[13px] text-[#374151]">
              Güvenlik Sorusu
            </label>
            <button
              type="button"
              class="text-[11px] text-[#9e9e9e] transition-colors hover:text-[#1f2937]"
              @click="refreshCaptcha"
            >
              Soruyu yenile
            </button>
          </div>
          <input
            id="register-captcha"
            v-model="captchaAnswer"
            type="text"
            inputmode="numeric"
            :placeholder="`${captchaA} + ${captchaB} = ?`"
            class="h-10 w-full border border-[#3e3e3e] bg-black/20 px-3 text-[13px] text-[#111827] placeholder-[#8f8f8f] focus:border-[#6a6a6a] focus:outline-none"
          >
        </div>

        <label class="flex cursor-pointer items-start gap-2.5 pt-1 text-[13px] leading-relaxed text-[#374151]">
          <input
            v-model="acceptedTerms"
            type="checkbox"
            class="mt-1 h-4 w-4 shrink-0 cursor-pointer border border-[#444444] bg-black/20 accent-[var(--color-brand-primary)]"
          >
          <span>
            Kişisel verileriniz,
            <NuxtLink to="/aydinlatma-metni" class="text-[#e11d24] hover:text-[#f43f45] hover:underline">
              Aydınlatma Metni
            </NuxtLink>
            kapsamında işlenmektedir. Hesabımı oluştur butonuna basarak
            <NuxtLink to="/uyelik-sozlesmesi" class="text-[#e11d24] hover:text-[#f43f45] hover:underline">
              Üyelik Sözleşmesi
            </NuxtLink>'ni,
            <NuxtLink to="/riza-metni" class="text-[#e11d24] hover:text-[#f43f45] hover:underline">
              Rıza Metni
            </NuxtLink>'ni,
            <NuxtLink to="/gizlilik-politikasi" class="text-[#e11d24] hover:text-[#f43f45] hover:underline">
              Gizlilik ve Çerez Politikası
            </NuxtLink>'nı okuduğunuzu ve kabul ettiğinizi onaylıyorsunuz.
          </span>
        </label>

        <p v-if="errorMessage" role="alert" class="text-[12px] text-[#f87171]">
          {{ errorMessage }}
        </p>

        <div class="pt-3 text-center">
          <button
            type="submit"
            :disabled="submitting"
            class="inline-flex min-w-[116px] items-center justify-center rounded-[2px] bg-[var(--color-brand-primary)] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[var(--color-brand-primary-dark)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {{ submitting ? 'Kaydediliyor...' : 'Devam Et' }}
          </button>
        </div>

        <div class="flex items-center justify-between pt-2 text-[13px]">
          <NuxtLink
            to="/sifre-sifirla"
            class="text-[#e11d24] transition-colors hover:text-[#f43f45] hover:underline"
          >
            Şifremi Unuttum
          </NuxtLink>
          <NuxtLink
            to="/giris"
            class="text-[#e11d24] transition-colors hover:text-[#f43f45] hover:underline"
          >
            Zaten Üyeyim
          </NuxtLink>
        </div>
      </form>
    </div>
  </div>
</template>
