<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCartStore } from '~/stores/cart'
import { formatPrice } from '~/utils/format'

definePageMeta({
  middleware: ['cart-not-empty']
})

useSeoMeta({
  title: 'Ödeme | Balıkesirspor Store',
  description: 'Eğitim amaçlı ödeme simülasyonu (adres, kargo ve sipariş onayı).'
})

const cartStore = useCartStore()

const step = ref<1 | 2 | 3 | 4>(1)
const fullName = ref('')
const phone = ref('')
const city = ref('Balıkesir')
const address = ref('')
const shippingMethod = ref<'standard' | 'express'>('standard')
const cardHolder = ref('')
const cardLastFour = ref('4242')
const orderNumber = ref('')
const formError = ref('')

const subtotal = computed(() => cartStore.subtotal ?? 0)
const shippingFee = computed(() => (shippingMethod.value === 'express' ? 75 : subtotal.value >= 1500 ? 0 : 49))
const grandTotal = computed(() => subtotal.value + shippingFee.value)

function nextFromAddress(): void {
  formError.value = ''
  if (!fullName.value.trim() || !phone.value.trim() || !address.value.trim()) {
    formError.value = 'Lütfen ad soyad, telefon ve adres alanlarını doldurun.'
    return
  }
  step.value = 2
}

function completeOrder(): void {
  formError.value = ''
  if (!cardHolder.value.trim()) {
    formError.value = 'Simülasyon için kart üzerindeki isim alanını girin.'
    return
  }
  orderNumber.value = `BKS-${Date.now().toString().slice(-6)}`
  cartStore.clear?.()
  step.value = 4
}
</script>

<template>
  <div class="site-container py-8">
    <MoleculesBreadcrumb
      class="mb-5"
      :items="[
        { label: 'Anasayfa', to: '/' },
        { label: 'Sepet', to: '/sepet' },
        { label: 'Ödeme' }
      ]"
    />

    <h1 class="mb-6 text-2xl font-bold text-white">Ödeme Simülasyonu</h1>

    <div class="mb-6 flex flex-wrap gap-2 text-xs">
      <span class="border px-3 py-1.5" :class="step === 1 ? 'border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] text-white' : 'border-[#333] bg-[#1a1a1a] text-[#aaa]'">1. Adres</span>
      <span class="border px-3 py-1.5" :class="step === 2 ? 'border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] text-white' : 'border-[#333] bg-[#1a1a1a] text-[#aaa]'">2. Kargo</span>
      <span class="border px-3 py-1.5" :class="step === 3 ? 'border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] text-white' : 'border-[#333] bg-[#1a1a1a] text-[#aaa]'">3. Ödeme</span>
      <span class="border px-3 py-1.5" :class="step === 4 ? 'border-emerald-600 bg-emerald-700 text-white' : 'border-[#333] bg-[#1a1a1a] text-[#aaa]'">4. Onay</span>
    </div>

    <div v-if="step === 4" class="max-w-xl border border-[#2e2e2e] bg-[#181818] p-6 space-y-4">
      <h2 class="text-xl font-semibold text-emerald-400">Siparişiniz Alındı (Demo)</h2>
      <p class="text-sm text-[#d4d4d4]">
        Sipariş numaranız: <strong class="text-white">{{ orderNumber }}</strong>. Bu ekran eğitim amaçlı simülasyondur; gerçek tahsilat yapılmamıştır.
      </p>
      <NuxtLink to="/" class="inline-block bg-[var(--color-brand-primary)] px-4 py-2 text-xs font-semibold text-white">
        Alışverişe Devam Et
      </NuxtLink>
    </div>

    <div v-else class="grid gap-6 lg:grid-cols-12">
      <div class="border border-[var(--color-border-subtle)] bg-[#161616] p-6 lg:col-span-8 space-y-4">
        <p v-if="formError" class="text-xs text-[#f87171]" role="alert">{{ formError }}</p>

        <div v-if="step === 1" class="space-y-4">
          <h2 class="text-base font-semibold text-white">Teslimat Adresi</h2>
          <input v-model="fullName" type="text" placeholder="Adınız Soyadınız" class="w-full border border-[#3a3a3a] bg-[#1f1f1f] px-3 py-2 text-sm text-white">
          <div class="grid gap-3 sm:grid-cols-2">
            <input v-model="phone" type="tel" placeholder="Telefon (05xx...)" class="w-full border border-[#3a3a3a] bg-[#1f1f1f] px-3 py-2 text-sm text-white">
            <input v-model="city" type="text" placeholder="İl / İlçe" class="w-full border border-[#3a3a3a] bg-[#1f1f1f] px-3 py-2 text-sm text-white">
          </div>
          <textarea v-model="address" rows="3" placeholder="Açık adres" class="w-full border border-[#3a3a3a] bg-[#1f1f1f] px-3 py-2 text-sm text-white" />
          <button type="button" class="bg-[var(--color-brand-primary)] px-5 py-2.5 text-xs font-semibold text-white" @click="nextFromAddress">
            Kargo Adımına Geç
          </button>
        </div>

        <div v-else-if="step === 2" class="space-y-4">
          <h2 class="text-base font-semibold text-white">Kargo Seçimi</h2>
          <label class="flex items-center justify-between border border-[#333] bg-[#1c1c1c] p-3 text-sm text-white">
            <span class="flex items-center gap-2">
              <input v-model="shippingMethod" type="radio" value="standard">
              Standart Kargo (2-4 iş günü)
            </span>
            <span>{{ subtotal >= 1500 ? 'Ücretsiz' : formatPrice(49) }}</span>
          </label>
          <label class="flex items-center justify-between border border-[#333] bg-[#1c1c1c] p-3 text-sm text-white">
            <span class="flex items-center gap-2">
              <input v-model="shippingMethod" type="radio" value="express">
              Hızlı Kargo (1-2 iş günü)
            </span>
            <span>{{ formatPrice(75) }}</span>
          </label>
          <div class="flex gap-2">
            <button type="button" class="border border-[#444] bg-[#262626] px-4 py-2 text-xs text-white" @click="step = 1">Geri</button>
            <button type="button" class="bg-[var(--color-brand-primary)] px-5 py-2 text-xs font-semibold text-white" @click="step = 3">Ödeme Adımına Geç</button>
          </div>
        </div>

        <div v-else class="space-y-4">
          <h2 class="text-base font-semibold text-white">Kart Bilgileri (Simülasyon)</h2>
          <input v-model="cardHolder" type="text" placeholder="Kart Üzerindeki Ad Soyad" class="w-full border border-[#3a3a3a] bg-[#1f1f1f] px-3 py-2 text-sm text-white">
          <input v-model="cardLastFour" type="text" maxlength="4" placeholder="Son 4 Hane (Demo)" class="w-full border border-[#3a3a3a] bg-[#1f1f1f] px-3 py-2 text-sm text-white">
          <div class="flex gap-2">
            <button type="button" class="border border-[#444] bg-[#262626] px-4 py-2 text-xs text-white" @click="step = 2">Geri</button>
            <button type="button" class="bg-[var(--color-brand-primary)] px-5 py-2 text-xs font-semibold text-white" @click="completeOrder">
              Siparişi Tamamla (Demo)
            </button>
          </div>
        </div>
      </div>

      <aside class="border border-[var(--color-border-subtle)] bg-[#161616] p-5 lg:col-span-4 space-y-3 h-fit">
        <h2 class="text-sm font-semibold uppercase text-white">Sipariş Özeti</h2>
        <div class="flex justify-between text-xs text-[#cfcfcf]">
          <span>Ara Toplam</span>
          <span class="tabular-nums">{{ formatPrice(subtotal) }}</span>
        </div>
        <div class="flex justify-between text-xs text-[#cfcfcf]">
          <span>Kargo</span>
          <span class="tabular-nums">{{ shippingFee === 0 ? 'Ücretsiz' : formatPrice(shippingFee) }}</span>
        </div>
        <div class="flex justify-between border-t border-[#2e2e2e] pt-3 text-sm font-bold text-white">
          <span>Genel Toplam</span>
          <span class="tabular-nums">{{ formatPrice(grandTotal) }}</span>
        </div>
      </aside>
    </div>
  </div>
</template>
