<script setup lang="ts">
const footerLinks = [
  { label: 'Satış Sözleşmesi', to: '/satis-sozlesmesi' },
  { label: 'Üyelik Sözleşmesi', to: '/uyelik-sozlesmesi' },
  { label: 'Aydınlatma Metni', to: '/aydinlatma-metni' },
  { label: 'Rıza Metni', to: '/riza-metni' },
  { label: 'Gizlilik ve Çerez Politikası', to: '/gizlilik-politikasi' },
  { label: 'Hakkımızda', to: '/hakkimizda' },
  { label: 'İletişim', to: '/iletisim' },
  { label: 'Teslimat ve İade', to: '/teslimat-ve-iade' }
]
</script>

<template>
  <footer class="mt-10 w-full border-t border-[#e5e7eb] bg-white">
    <div class="site-container py-9">
      <div class="mb-7 flex flex-col items-center gap-2.5 text-center">
        <p class="text-[20px] font-medium tracking-tight text-[#1f2937]">
          Bizi Takip Edin
        </p>
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          class="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-brand-primary)] text-white transition-colors hover:bg-[var(--color-brand-primary-dark)]"
        >
          <AtomsBaseIcon name="instagram" :size="15" />
        </a>
      </div>

      <div class="mx-auto grid max-w-[820px] grid-cols-2 gap-2 md:grid-cols-4">
        <NuxtLink
          v-for="link in footerLinks"
          :key="link.to"
          :to="link.to"
          class="flex items-center justify-center border border-[#d1d5db] bg-white px-3 py-2 text-center text-[11px] font-medium text-[#374151] transition-colors hover:border-[var(--color-brand-primary)] hover:text-[#111827]"
        >
          {{ link.label }}
        </NuxtLink>
      </div>

      <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
        <div class="flex h-10 items-center gap-3 bg-white px-4 text-[10px] font-bold tracking-wide text-[#222222]">
          <span class="text-[#1d4ed8]">ÖDEME SİMÜLASYONU</span>
          <span class="text-[#991b1b]">TAKSİT DEMO</span>
          <span class="text-[#374151]">HAVALE / EFT</span>
        </div>
        <div class="flex h-10 items-center gap-3 bg-white px-4 text-[10px] font-extrabold text-[#1f2937]">
          <span class="text-[#1e3a8a]">KART</span>
          <span class="text-[#b91c1c]">MASTER</span>
          <span class="text-[#c2410c]">TROY</span>
        </div>
        <div class="flex h-10 items-center gap-2 bg-white px-4 text-[11px] font-semibold text-[#111827]">
          <AtomsBaseIcon name="shield" :size="16" class="text-[#15803d]" />
          <span>Eğitim Amaçlı Demo</span>
        </div>
      </div>
    </div>

    <div class="w-full bg-[var(--color-brand-primary)] px-4 py-2 text-center text-[11px] text-white">
      © 2026 Balıkesirspor Store Klonu · Eğitim amaçlı e-ticaret simülasyonudur; gerçek ödeme veya teslimat yapılmaz.
    </div>
  </footer>
</template>

<!-- bks-footer-light -->
<style scoped>
footer {
  background-color: #ffffff !important;
  color: #374151 !important;
}
footer a:not([aria-label="Instagram"]) {
  background-color: #ffffff !important;
  color: #374151 !important;
  border-color: #d1d5db !important;
}
footer a:not([aria-label="Instagram"]):hover {
  background-color: #f3f4f6 !important;
  color: #111827 !important;
}
</style>
<!-- /bks-footer-light -->
