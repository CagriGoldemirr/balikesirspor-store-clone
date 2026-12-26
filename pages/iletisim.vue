<script setup lang="ts">
useSeoMeta({
  title: 'İletişim | Balıkesirspor Store',
  description: 'Balıkesirspor Store ve Balıkesirspor Tesisleri iletişim ve adres bilgileri.'
})
</script>

<template>
  <div class="mx-auto max-w-[1080px] px-4 py-6">
    <!-- Breadcrumb -->
    <nav aria-label="Breadcrumb" class="mb-2 flex items-center gap-2 text-[12px] text-[#b5b5b5]">
      <NuxtLink to="/" class="flex items-center hover:text-[#111827] transition-colors" aria-label="Ana Sayfa">
        <span>Ana Sayfa</span>
      </NuxtLink>
      <span class="text-[#7a7a7a]">›</span>
      <span class="text-[#374151]">İletişim</span>
    </nav>

    <!-- Sayfa Başlığı -->
    <h1 class="mb-10 text-[24px] font-semibold text-white">
      İletişim
    </h1>

    <!-- İletişim İçeriği -->
    <div class="space-y-12 pb-16 text-[13px] leading-relaxed text-[#374151]">
      <section class="space-y-4">
        <h2 class="text-[14px] font-bold text-[#1f2937]">
          Store Adres
        </h2>
        <p>Bahçelievler Mah. Atatürk Cad. No:2/A Altıeylül/BALIKESİR</p>
        <p>
          <a href="tel:02662431966" class="hover:text-[#111827] transition-colors">
            0 (266) 243 19 66
          </a>
        </p>
        <p>
          <a href="mailto:info@balikesirsporstore.com" class="hover:text-[#111827] transition-colors">
            info@balikesirsporstore.com
          </a>
        </p>
      </section>

      <section class="space-y-4">
        <h2 class="text-[14px] font-bold text-[#1f2937]">
          Balıkesirspor Tesisleri
        </h2>
        <p>Gümüşçeşme Mah. Eski Kepsut Yolu Ali Hikmet Paşa Tesisleri Yanı Balıkesirspor Tesisleri</p>
        <p>
          <a href="tel:02662391235" class="hover:text-[#111827] transition-colors">
            0 (266) 239 12 35
          </a>
        </p>
        <p>
          <a href="mailto:info@balikesirspor.com.tr" class="hover:text-[#111827] transition-colors">
            info@balikesirspor.com.tr
          </a>
        </p>
      </section>
    </div>
  </div>
</template>
