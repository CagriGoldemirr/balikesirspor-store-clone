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
    <div class="p-3 pb-2">
      <div class="relative aspect-square overflow-hidden bg-white">
        <NuxtLink :to="`/urun/${props.product.slug}`" class="block h-full w-full">
          <img
            :src="imageSrc"
            :alt="props.product.name"
            loading="lazy"
            class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          >
        </NuxtLink>

        <div v-if="isLocal" class="pointer-events-none absolute left-1.5 top-1.5 z-10">
          <AtomsBaseBadge variant="local" size="xs">
            YERLİ ÜRETİM
          </AtomsBaseBadge>
        </div>

        <div class="absolute right-1.5 top-1.5 z-10 flex flex-col gap-1.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            :aria-label="props.isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'"
            class="flex h-8 w-8 items-center justify-center rounded-sm bg-[#141414]/85 text-white hover:bg-[var(--color-brand-primary)] transition-colors"
            @click.prevent.stop="emit('toggle-favorite', props.product.id)"
          >
            <AtomsBaseIcon
              :name="props.isFavorite ? 'heart-filled' : 'heart'"
              :size="15"
              :class="props.isFavorite ? 'text-[var(--color-brand-primary-text)]' : 'text-white'"
            />
          </button>
          <button
            type="button"
            aria-label="Hızlı önizleme"
            class="flex h-8 w-8 items-center justify-center rounded-sm bg-[#141414]/85 text-white hover:bg-[var(--color-brand-primary)] transition-colors"
            @click.prevent.stop="emit('quick-view', props.product)"
          >
            <AtomsBaseIcon name="eye" :size="15" />
          </button>
        </div>
      </div>
    </div>

    <div class="flex flex-1 flex-col items-center px-3 pb-4 pt-2 text-center">
      <NuxtLink
        :to="`/urun/${props.product.slug}`"
        class="line-clamp-2 min-h-[2.4rem] text-[13px] font-medium uppercase leading-snug tracking-wide text-[var(--color-text-primary)] hover:text-white transition-colors"
      >
        {{ props.product.name }}
      </NuxtLink>

      <div class="mt-auto flex flex-col items-center pt-3">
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
