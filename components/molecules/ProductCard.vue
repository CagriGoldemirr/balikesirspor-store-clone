<script setup lang="ts">
import { computed } from 'vue'
import type { Product } from '~/types/catalog'

interface Props {
  product: Product
  isFavorite?: boolean
  showLocalBadge?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isFavorite: false,
  showLocalBadge: undefined
})

const emit = defineEmits<{
  'toggle-favorite': [productId: number]
  'quick-view': [product: Product]
}>()

const imageSrc = computed(
  () => props.product.images[0] ?? '/images/placeholders/formalar.svg'
)

const hasDiscount = computed(
  () => props.product.discountPrice !== null && props.product.discountPrice < props.product.price
)

const isLocal = computed(
  () =>
    props.showLocalBadge ??
    (props.product.tags.includes('yerli') || props.product.collectionSlug === '1966-nostalji')
)
</script>

<template>
  <article class="group flex h-full flex-col border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] transition-colors hover:border-[#4a4a4a]">
    <div class="p-2.5 pb-1.5">
      <div class="relative aspect-square w-full overflow-hidden bg-white">
        <NuxtLink :to="`/urun/${props.product.slug}`" class="flex h-full w-full items-center justify-center">
          <img
            :src="imageSrc"
            :alt="props.product.name"
            loading="lazy"
            class="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          >
        </NuxtLink>

        <div v-if="isLocal" class="pointer-events-none absolute left-1.5 top-1.5 z-10">
          <AtomsBaseBadge variant="local" size="xs">
            YERLİ ÜRETİM
          </AtomsBaseBadge>
        </div>

        <div class="absolute right-1.5 top-1.5 z-10 flex flex-col gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            :aria-label="props.isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'"
            class="flex h-7 w-7 items-center justify-center rounded-sm bg-[#202020]/85 text-white hover:bg-[var(--color-brand-primary)] transition-colors"
            @click.prevent.stop="emit('toggle-favorite', props.product.id)"
          >
            <AtomsBaseIcon
              :name="props.isFavorite ? 'heart-filled' : 'heart'"
              :size="14"
              :class="props.isFavorite ? 'text-[var(--color-brand-primary-text)]' : 'text-white'"
            />
          </button>
          <button
            type="button"
            aria-label="Hızlı önizleme"
            class="flex h-7 w-7 items-center justify-center rounded-sm bg-[#202020]/85 text-white hover:bg-[var(--color-brand-primary)] transition-colors"
            @click.prevent.stop="emit('quick-view', props.product)"
          >
            <AtomsBaseIcon name="eye" :size="14" />
          </button>
        </div>
      </div>
    </div>

    <div class="flex flex-1 flex-col items-center px-2.5 pb-3.5 pt-2.5 text-center">
      <NuxtLink
        :to="`/urun/${props.product.slug}`"
        class="line-clamp-2 min-h-[2.1rem] text-[12px] font-medium uppercase leading-snug tracking-wide !text-[#374151] hover:!text-[#374151] focus:!text-[#374151] transition-colors"
      >
        {{ props.product.name }}
      </NuxtLink>

      <div class="mt-auto flex flex-col items-center pt-4">
        <AtomsBasePrice
          v-if="hasDiscount"
          :amount="props.product.price"
          size="sm"
          emphasis="muted"
          strikethrough
        />
        <AtomsBasePrice
          :amount="hasDiscount && props.product.discountPrice !== null ? props.product.discountPrice : props.product.price"
          size="md"
          emphasis="default"
        />
      </div>
    </div>
  </article>
</template>
