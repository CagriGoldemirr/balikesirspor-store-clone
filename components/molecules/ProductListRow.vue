<script setup lang="ts">
import { computed } from 'vue'
import type { Product } from '~/types/catalog'

interface Props {
  product: Product
  isFavorite?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isFavorite: false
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
</script>

<template>
  <article class="flex flex-col gap-4 border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-3 transition-colors hover:border-[#4a4a4a] sm:flex-row">
    <NuxtLink
      :to="`/urun/${props.product.slug}`"
      class="relative h-40 w-full shrink-0 overflow-hidden bg-white sm:h-32 sm:w-32"
    >
      <img
        :src="imageSrc"
        :alt="props.product.name"
        loading="lazy"
        class="h-full w-full object-cover"
      >
      <div v-if="props.product.discountRate > 0" class="absolute left-1.5 top-1.5">
        <AtomsBaseBadge variant="primary" size="xs">
          %{{ props.product.discountRate }}
        </AtomsBaseBadge>
      </div>
    </NuxtLink>

    <div class="flex min-w-0 flex-1 flex-col justify-between gap-2">
      <div>
        <NuxtLink
          :to="`/urun/${props.product.slug}`"
          class="text-sm font-semibold uppercase tracking-wide text-[var(--color-text-primary)] hover:text-[#111827] transition-colors"
        >
          {{ props.product.name }}
        </NuxtLink>
        <p class="mt-1 line-clamp-2 text-xs text-[var(--color-text-secondary)]">
          {{ props.product.shortDescription }}
        </p>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div class="flex items-baseline gap-2">
          <AtomsBasePrice
            :amount="hasDiscount && props.product.discountPrice !== null ? props.product.discountPrice : props.product.price"
            size="lg"
            emphasis="default"
          />
          <AtomsBasePrice
            v-if="hasDiscount"
            :amount="props.product.price"
            size="sm"
            emphasis="muted"
            strikethrough
          />
        </div>

        <div class="flex items-center gap-2">
          <AtomsBaseButton
            variant="secondary"
            size="sm"
            @click="emit('quick-view', props.product)"
          >
            <AtomsBaseIcon name="eye" :size="14" />
            Önizle
          </AtomsBaseButton>
          <AtomsBaseButton
            variant="outline"
            size="sm"
            :aria-label="props.isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'"
            @click="emit('toggle-favorite', props.product.id)"
          >
            <AtomsBaseIcon
              :name="props.isFavorite ? 'heart-filled' : 'heart'"
              :size="14"
              :class="props.isFavorite ? 'text-[var(--color-brand-primary-text)]' : ''"
            />
          </AtomsBaseButton>
        </div>
      </div>
    </div>
  </article>
</template>
