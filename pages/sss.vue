<script setup lang="ts">
useSeoMeta({
  title: 'Sıkça Sorulan Sorular | Balıkesirspor Store',
  description: 'Sipariş, kargo, beden seçimi ve iade koşulları hakkında sıkça sorulan sorular.'
})

const faqs = [
  {
    q: 'Siparişim ne kadar sürede kargoya verilir?',
    a: 'Eğitim amaçlı demo simülasyonda gerçek gönderim yapılmaz. Senaryo gereği siparişler 1–3 iş günü içinde hazırlanıp kargoya verilir.'
  },
  {
    q: 'Kargo ücreti ne kadar?',
    a: '5.000,00 ₺ ve üzeri sepetlerde kargo ücretsizdir. Altındaki siparişlerde sabit 99,00 ₺ kargo bedeli uygulanır.'
  },
  {
    q: 'Demo kupon kodları nelerdir?',
    a: 'Sepet sayfasında BALKES10 (%10 indirim) ve 500,00 ₺ üzeri alışverişlerde TARAFTAR1966 (100,00 ₺ indirim) kodlarını deneyebilirsiniz.'
  },
  {
    q: 'İade ve değişim koşulları nelerdir?',
    a: 'Kullanılmamış ve etiketi çıkarılmamış ürünlerde teslimattan itibaren 14 gün içinde değişim ve iade süreci başlatılabilir.'
  },
  {
    q: 'Ödeme bilgilerim gerçekten çekiliyor mu?',
    a: 'Hayır. Bu uygulama eğitim amaçlı bir e-ticaret klonudur; gerçek kart tahsilatı veya faturalandırma yapılmaz.'
  }
]
</script>

<template>
  <div class="site-container pb-14 pt-5">
    <MoleculesBreadcrumb :items="[{ label: 'Anasayfa', to: '/' }, { label: 'Sıkça Sorulan Sorular' }]" />

    <div class="mt-4 max-w-3xl space-y-5">
      <h1 class="text-2xl font-bold text-white">Sıkça Sorulan Sorular</h1>
      <p class="text-sm text-[var(--color-text-secondary)]">
        Sipariş, kargo ve demo ödeme akışıyla ilgili en çok merak edilen konular.
      </p>

      <div class="divide-y divide-[var(--color-border-subtle)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]">
        <details v-for="item in faqs" :key="item.q" class="group p-4">
          <summary class="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-white">
            <span>{{ item.q }}</span>
            <span class="text-[var(--color-brand-primary-text)] transition-transform group-open:rotate-45">+</span>
          </summary>
          <p class="mt-3 text-xs leading-relaxed text-[var(--color-text-secondary)]">
            {{ item.a }}
          </p>
        </details>
      </div>
    </div>
  </div>
</template>
