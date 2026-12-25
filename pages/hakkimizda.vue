<script setup lang="ts">
const breadcrumbItems = [
  { label: 'Anasayfa', to: '/' },
  { label: 'Hakkımızda' }
]

useSeoMeta({
  title: 'Hakkımızda | Balıkesirspor Store',
  description: 'Balıkesirspor Store hakkında genel bilgiler ve bu eğitim amaçlı e-ticaret klonunun kapsamı.',
  ogTitle: 'Hakkımızda | Balıkesirspor Store',
  ogDescription: 'Balıkesirspor lisanslı taraftar ürünleri vitrini — eğitim amaçlı Nuxt 3 projesi.'
})
</script>

<template>
  <div class="site-container py-6">
    <div class="mb-5 space-y-2">
      <MoleculesBreadcrumb :items="breadcrumbItems" />
      <AtomsBaseHeading :level="1" size="xl">
        Hakkımızda
      </AtomsBaseHeading>
    </div>

    <section class="space-y-4 border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-6 text-sm leading-relaxed text-[var(--color-text-secondary)]">
      <p class="text-[var(--color-text-primary)]">
        Balıkesirspor Store Klonu, Web Programlama dersi kapsamında geliştirilen eğitim amaçlı bir e-ticaret uygulamasıdır.
      </p>
      <p>
        Uygulama; formalar, kışlık giyim, atkı-bere-eldiven, bebek-çocuk ürünleri ve hediyelik eşya kategorilerini modern bir web arayüzüyle sunar. Katalog verileri yerel Express REST API üzerinden, kullanıcıya özel işlemler ise istemci tarafı durum yönetimiyle çalıştırılır.
      </p>
      <p>
        Bu proje gerçek bir satış platformu değildir; gerçek ödeme, faturalandırma veya kargo teslimatı yapılmaz. Ürün görselleri ve bilgiler yalnızca arayüz gösterimi ve test amaçlı kullanılmaktadır.
      </p>
      <div class="pt-2">
        <NuxtLink
          to="/iletisim"
          class="inline-flex h-9 items-center justify-center rounded-sm bg-[var(--color-brand-primary)] px-4 text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:bg-[var(--color-brand-primary-dark)]"
        >
          İletişime Geç
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
