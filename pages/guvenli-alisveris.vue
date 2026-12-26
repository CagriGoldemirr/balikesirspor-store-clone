<script setup lang="ts">
useSeoMeta({
  title: 'Güvenli Alışveriş | Balıkesirspor Store',
  description: 'Balıkesirspor Store klonu güvenlik ve ödeme simülasyonu bilgilendirmesi.'
})
</script>

<template>
  <div class="site-container pb-14 pt-5">
    <MoleculesBreadcrumb :items="[{ label: 'Anasayfa', to: '/' }, { label: 'Güvenli Alışveriş' }]" />

    <div class="mt-4 max-w-3xl space-y-4 border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-6">
      <h1 class="text-2xl font-bold text-white">Güvenli Alışveriş</h1>
      <p class="text-sm leading-relaxed text-[var(--color-text-secondary)]">
        Bu proje eğitim amaçlı geliştirilmiş bir e-ticaret klonudur. Gerçek kredi kartı numarası girilmemeli ve hiçbir finansal işlem gerçekleştirilmemektedir.
      </p>
      <ul class="list-inside list-disc space-y-2 text-sm text-[#374151]">
        <li>Kimlik doğrulama ve veri erişimi Firebase Authentication &amp; Firestore güvenlik kurallarıyla korunur.</li>
        <li>Her kullanıcı yalnızca kendi sepet, favori, adres ve sipariş kayıtlarına erişebilir.</li>
        <li>Ödeme adımı yalnızca kullanıcı deneyimini göstermek amacıyla simüle edilir.</li>
      </ul>
      <div class="flex flex-wrap gap-3 pt-2 text-xs">
        <NuxtLink to="/sss" class="text-[var(--color-brand-primary-text)] hover:underline">
          Sıkça Sorulan Sorular →
        </NuxtLink>
        <NuxtLink to="/teslimat-ve-iade" class="text-[var(--color-brand-primary-text)] hover:underline">
          Teslimat ve İade →
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
