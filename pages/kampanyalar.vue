<script setup lang="ts">
import { computed } from 'vue'
import { API_BASE_URL } from '~/composables/useApi'
import type { ApiResponse, Campaign } from '~/types/catalog'
import { formatDate } from '~/utils/format'

useSeoMeta({
  title: 'Kampanyalar ve İndirimler | Balıkesirspor Store',
  description: 'Balıkesirspor Store güncel kampanyaları ve indirimli taraftar ürünleri.'
})

const { data: res, pending, error } = await useFetch<ApiResponse<Campaign[]>>(
  `${API_BASE_URL}/campaigns`,
  {
    key: 'campaigns-list',
    default: () => ({ success: true, data: [] })
  }
)

const campaigns = computed(() => res.value?.data ?? [])
</script>

<template>
  <div class="site-container py-5">
    <div class="mb-6 space-y-2 border-b border-[var(--color-border-subtle)] pb-4">
      <MoleculesBreadcrumb :items="[{ label: 'Anasayfa', to: '/' }, { label: 'Kampanyalar' }]" />
      <AtomsBaseHeading :level="1" size="xl" uppercase>
        Kampanyalar
      </AtomsBaseHeading>
      <p class="text-sm text-[var(--color-text-secondary)]">
        Aktif sezon fırsatları ve taraftar indirimleri. (Demo kupon kodları: <strong class="text-white">BALKES10</strong>, <strong class="text-white">TARAFTAR1966</strong>)
      </p>
    </div>

    <div v-if="error" class="py-6">
      <AtomsBaseAlert variant="warning" title="Kampanyalar yüklenemedi">
        Yerel API sunucusunun çalıştığından emin olup sayfayı yenileyin.
      </AtomsBaseAlert>
    </div>

    <div v-else-if="pending" class="grid gap-4 md:grid-cols-2">
      <AtomsBaseSkeleton v-for="n in 4" :key="n" height="190px" />
    </div>

    <div v-else-if="campaigns.length > 0" class="grid gap-4 md:grid-cols-2">
      <NuxtLink
        v-for="campaign in campaigns"
        :key="campaign.id"
        :to="`/kampanyalar/${campaign.slug}`"
        class="group flex flex-col justify-between border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-5 transition-colors hover:border-[var(--color-brand-primary)]"
      >
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="bg-[var(--color-brand-primary)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
              {{ campaign.discountLabel }}
            </span>
            <span class="text-[11px] text-[var(--color-text-muted)]">
              {{ formatDate(campaign.startDate) }} – {{ formatDate(campaign.endDate) }}
            </span>
          </div>
          <h2 class="pt-1 text-lg font-bold text-white transition-colors group-hover:text-[var(--color-brand-primary-text)]">
            {{ campaign.title }}
          </h2>
          <p class="text-xs font-medium text-[#d4d4d4]">
            {{ campaign.subtitle }}
          </p>
          <p class="text-xs leading-relaxed text-[var(--color-text-secondary)]">
            {{ campaign.description }}
          </p>
        </div>

        <span class="mt-4 inline-flex items-center text-xs font-semibold text-[var(--color-brand-primary-text)]">
          Kampanya Ürünlerini Gör →
        </span>
      </NuxtLink>
    </div>

    <MoleculesEmptyState v-else title="Şu anda aktif kampanya bulunmuyor." />
  </div>
</template>
