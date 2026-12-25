<script setup lang="ts">
import type { Banner, CategoryTreeNode } from '~/types/catalog'

interface Props {
  categories: CategoryTreeNode[]
  banners?: Banner[]
}

const props = withDefaults(defineProps<Props>(), {
  banners: () => []
})
</script>

<template>
  <section class="site-container">
    <div class="flex flex-col gap-3.5 sm:flex-row sm:items-stretch">
      <!-- Sol kırmızı kategori menüsü: ana sayfada her ekran boyutunda sürekli açık -->
      <div class="w-full shrink-0 sm:w-[195px] md:w-[210px] lg:w-[220px]">
        <OrganismsCategorySidebarMenu :categories="props.categories" />
      </div>

      <!-- Sağ stadyum banner'ı -->
      <div class="min-w-0 flex-1 sm:pt-3">
        <NuxtLink
          :to="props.banners[0]?.ctaLink || '/kategori/formalar'"
          class="block h-full min-h-[180px] w-full overflow-hidden border border-[var(--color-border-subtle)] bg-[#050505] sm:min-h-[260px] lg:h-[318px]"
        >
          <img
            src="/images/banners/site-kapak2-11796679517.jpg"
            alt="Balıkesirspor Store Resmi Taraftar Ürünleri"
            class="h-full w-full object-cover object-center"
          >
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
