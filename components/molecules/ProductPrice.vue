<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  price: number
  discountPrice?: number | null
  size?: 'sm' | 'md' | 'lg'
  stacked?: boolean
  centered?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  discountPrice: null,
  size: 'md',
  stacked: true,
  centered: false
})

const hasDiscount = computed(
  () => props.discountPrice !== null && props.discountPrice < props.price
)
</script>

<template>
  <div
    :class="[
      'flex gap-1',
      props.stacked ? 'flex-col' : 'flex-row items-baseline gap-2',
      props.centered ? 'items-center justify-center text-center' : 'items-start'
    ]"
  >
    <AtomsBasePrice
      v-if="hasDiscount"
      :amount="props.price"
      size="sm"
      emphasis="muted"
      strikethrough
    />
    <AtomsBasePrice
      :amount="hasDiscount && props.discountPrice !== null ? props.discountPrice : props.price"
      :size="props.size"
      emphasis="default"
    />
  </div>
</template>
