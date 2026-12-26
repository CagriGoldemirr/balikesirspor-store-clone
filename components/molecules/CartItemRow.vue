<script setup lang="ts">
import { computed } from 'vue'
import type { CartItem } from '~/types/cart'

interface Props {
  item: CartItem
  compact?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  compact: false
})

const emit = defineEmits<{
  'update-quantity': [itemId: string, quantity: number]
  remove: [itemId: string]
}>()

const unitPrice = computed(() => props.item.discountPrice ?? props.item.price)
const lineTotal = computed(() => unitPrice.value * props.item.quantity)

function decrease(): void {
  if (props.item.quantity > 1) {
    emit('update-quantity', props.item.id, props.item.quantity - 1)
  }
}

function increase(): void {
  if (props.item.quantity < props.item.maxStock) {
    emit('update-quantity', props.item.id, props.item.quantity + 1)
  }
}
</script>

<template>
  <div class="flex gap-3 border-b border-[var(--color-border-subtle)] py-3 last:border-b-0">
    <NuxtLink
      :to="`/urun/${props.item.slug}`"
      :class="['shrink-0 overflow-hidden bg-white', props.compact ? 'h-16 w-16' : 'h-20 w-20']"
    >
      <img
        :src="props.item.image"
        :alt="props.item.name"
        class="h-full w-full object-cover"
      >
    </NuxtLink>

    <div class="flex min-w-0 flex-1 flex-col justify-between gap-2">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <NuxtLink
            :to="`/urun/${props.item.slug}`"
            class="line-clamp-2 text-xs font-semibold uppercase text-[var(--color-text-primary)] hover:text-[#111827] transition-colors"
          >
            {{ props.item.name }}
          </NuxtLink>
          <p class="mt-0.5 text-[11px] text-[var(--color-text-secondary)]">
            Beden: {{ props.item.size }}
          </p>
        </div>
        <button
          type="button"
          aria-label="Ürünü sepetten sil"
          class="shrink-0 p-1 text-[var(--color-text-muted)] hover:text-[var(--color-brand-primary-text)] transition-colors"
          @click="emit('remove', props.item.id)"
        >
          <AtomsBaseIcon name="trash" :size="15" />
        </button>
      </div>

      <div class="flex items-center justify-between gap-2">
        <div class="inline-flex items-center rounded-sm border border-[var(--color-border-subtle)] bg-[var(--color-surface-input)]">
          <button
            type="button"
            :disabled="props.item.quantity <= 1"
            aria-label="Adet azalt"
            class="flex h-7 w-7 items-center justify-center text-[var(--color-text-secondary)] hover:text-[#111827] disabled:opacity-40"
            @click="decrease"
          >
            <AtomsBaseIcon name="minus" :size="12" />
          </button>
          <span class="min-w-[1.75rem] text-center text-xs font-semibold tabular-nums text-[var(--color-text-primary)]">
            {{ props.item.quantity }}
          </span>
          <button
            type="button"
            :disabled="props.item.quantity >= props.item.maxStock"
            aria-label="Adet artır"
            class="flex h-7 w-7 items-center justify-center text-[var(--color-text-secondary)] hover:text-[#111827] disabled:opacity-40"
            @click="increase"
          >
            <AtomsBaseIcon name="plus" :size="12" />
          </button>
        </div>

        <AtomsBasePrice :amount="lineTotal" size="sm" emphasis="default" />
      </div>
    </div>
  </div>
</template>
