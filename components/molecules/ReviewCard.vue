<script setup lang="ts">
import type { Review } from '~/types/user'
import { formatDate } from '~/utils/format'

interface Props {
  review: Review
}

const props = defineProps<Props>()
</script>

<template>
  <article class="rounded-sm border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-4 space-y-2.5">
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-center gap-3">
        <AtomsBaseAvatar :name="props.review.userName" size="sm" />
        <div>
          <p class="text-sm font-semibold text-[var(--color-text-primary)]">
            {{ props.review.userName }}
          </p>
          <p class="text-xs text-[var(--color-text-muted)]">
            {{ formatDate(props.review.createdAt) }}
          </p>
        </div>
      </div>
      <AtomsBaseRating :rating="props.review.rating" size="sm" />
    </div>

    <p v-if="props.review.title" class="text-sm font-medium text-[var(--color-text-primary)]">
      {{ props.review.title }}
    </p>
    <p class="text-sm leading-relaxed text-[var(--color-text-secondary)]">
      {{ props.review.comment }}
    </p>
  </article>
</template>
