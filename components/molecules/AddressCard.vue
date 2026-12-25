<script setup lang="ts">
import type { Address } from '~/types/user'

interface Props {
  address: Address
  selected?: boolean
  selectable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  selected: false,
  selectable: false
})

const emit = defineEmits<{
  select: [addressId: string]
  edit: [address: Address]
  delete: [addressId: string]
}>()
</script>

<template>
  <article
    :class="[
      'flex flex-col gap-2 rounded-sm border p-4 transition-colors',
      props.selected
        ? 'border-[var(--color-brand-primary)] bg-[#1f1617]'
        : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]',
      props.selectable ? 'cursor-pointer hover:border-[#555555]' : ''
    ]"
    @click="props.selectable && emit('select', props.address.id)"
  >
    <div class="flex items-start justify-between gap-2">
      <div class="flex items-center gap-2">
        <p class="text-sm font-semibold text-[var(--color-text-primary)]">
          {{ props.address.title }}
        </p>
        <AtomsBaseBadge v-if="props.address.isDefault" variant="primary" size="xs">
          Varsayılan
        </AtomsBaseBadge>
      </div>

      <div class="flex items-center gap-1" @click.stop>
        <AtomsBaseButton
          variant="ghost"
          size="sm"
          aria-label="Adresi düzenle"
          @click="emit('edit', props.address)"
        >
          <AtomsBaseIcon name="edit" :size="14" />
        </AtomsBaseButton>
        <AtomsBaseButton
          variant="ghost"
          size="sm"
          aria-label="Adresi sil"
          @click="emit('delete', props.address.id)"
        >
          <AtomsBaseIcon name="trash" :size="14" class="text-[#f87171]" />
        </AtomsBaseButton>
      </div>
    </div>

    <p class="text-xs font-medium text-[var(--color-text-primary)]">
      {{ props.address.fullName }} · {{ props.address.phone }}
    </p>
    <p class="text-xs leading-relaxed text-[var(--color-text-secondary)]">
      {{ props.address.addressLine }}
    </p>
    <p class="text-xs text-[var(--color-text-muted)]">
      {{ props.address.district }} / {{ props.address.city }} {{ props.address.postalCode }}
    </p>
  </article>
</template>
