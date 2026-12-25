<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  rating: number
  max?: number
  interactive?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  max: 5,
  interactive: false,
  size: 'md'
})

const emit = defineEmits<{
  select: [value: number]
}>()

const sizeMap: Record<NonNullable<Props['size']>, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-5 w-5'
}

const stars = computed(() =>
  Array.from({ length: props.max }, (_, index) => index + 1)
)

const roundedRating = computed(() => Math.round(props.rating))

function handleSelect(star: number): void {
  if (props.interactive) {
    emit('select', star)
  }
}
</script>

<template>
  <div
    class="inline-flex items-center gap-0.5"
    :aria-label="`${props.rating} / ${props.max} yıldız`"
  >
    <template v-if="props.interactive">
      <button
        v-for="star in stars"
        :key="star"
        type="button"
        class="p-0.5 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-brand-primary)]"
        :aria-label="`${star} yıldız ver`"
        @click="handleSelect(star)"
      >
        <svg
          :class="[sizeMap[props.size], star <= roundedRating ? 'text-[#f59e0b]' : 'text-[#404040]']"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      </button>
    </template>
    <template v-else>
      <svg
        v-for="star in stars"
        :key="star"
        :class="[sizeMap[props.size], star <= roundedRating ? 'text-[#f59e0b]' : 'text-[#404040]']"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    </template>
  </div>
</template>
