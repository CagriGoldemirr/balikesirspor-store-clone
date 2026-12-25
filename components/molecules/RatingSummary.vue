<script setup lang="ts">
interface Props {
  rating: number
  reviewCount: number
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'sm'
})
</script>

<template>
  <div class="inline-flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
    <AtomsBaseRating :rating="props.rating" :size="props.size" />
    <span class="font-medium text-[var(--color-text-primary)] tabular-nums">
      {{ props.rating.toFixed(1) }}
    </span>
    <span>({{ props.reviewCount }} değerlendirme)</span>
  </div>
</template>
