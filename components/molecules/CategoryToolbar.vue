<script setup lang="ts">
import type { ProductSortOption } from '~/types/catalog'

interface Props {
  viewMode: 'grid' | 'list'
  sort: ProductSortOption
  limit: number
  total?: number
}

const props = withDefaults(defineProps<Props>(), {
  total: undefined
})

const emit = defineEmits<{
  'update:viewMode': [mode: 'grid' | 'list']
  'update:sort': [sort: ProductSortOption]
  'update:limit': [limit: number]
}>()

const sortOptions: { value: ProductSortOption; label: string }[] = [
  { value: 'newest', label: 'Varsayılan' },
  { value: 'price_asc', label: 'Fiyat (Artan)' },
  { value: 'price_desc', label: 'Fiyat (Azalan)' },
  { value: 'popular', label: 'Popülerlik' }
]

const limitOptions = [
  { value: 12, label: '12' },
  { value: 24, label: '24' },
  { value: 36, label: '36' }
]

function isSortOption(value: string): value is ProductSortOption {
  return (
    value === 'newest' ||
    value === 'price_asc' ||
    value === 'price_desc' ||
    value === 'popular'
  )
}

function handleSortChange(value: string): void {
  if (isSortOption(value)) {
    emit('update:sort', value)
  }
}

function handleLimitChange(value: string): void {
  const num = Number(value)
  if (Number.isInteger(num) && num > 0) {
    emit('update:limit', num)
  }
}
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-3 pb-4">
    <p v-if="props.total !== undefined" class="text-xs text-[var(--color-text-secondary)]">
      Toplam <span class="font-semibold text-[var(--color-text-primary)]">{{ props.total }}</span> ürün
    </p>
    <div v-else />

    <div class="flex flex-wrap items-center gap-3">
      <div class="inline-flex overflow-hidden rounded-[2px] border border-[var(--color-border-subtle)]">
        <button
          type="button"
          aria-label="Izgara görünümü"
          :class="[
            'flex h-8 w-8 items-center justify-center transition-colors',
            props.viewMode === 'grid'
              ? 'bg-[var(--color-brand-primary)] text-white'
              : 'bg-[var(--color-surface-card)] text-[var(--color-text-secondary)] hover:text-[#111827]'
          ]"
          @click="emit('update:viewMode', 'grid')"
        >
          <AtomsBaseIcon name="grid" :size="15" />
        </button>
        <button
          type="button"
          aria-label="Liste görünümü"
          :class="[
            'flex h-8 w-8 items-center justify-center border-l border-[var(--color-border-subtle)] transition-colors',
            props.viewMode === 'list'
              ? 'bg-[var(--color-brand-primary)] text-white'
              : 'bg-[var(--color-surface-card)] text-[var(--color-text-secondary)] hover:text-[#111827]'
          ]"
          @click="emit('update:viewMode', 'list')"
        >
          <AtomsBaseIcon name="list" :size="15" />
        </button>
      </div>

      <div class="flex items-center gap-2">
        <span class="text-xs text-[var(--color-text-secondary)]">Sırala</span>
        <div class="w-36">
          <AtomsBaseSelect
            :model-value="props.sort"
            :options="sortOptions"
            size="sm"
            @update:model-value="handleSortChange"
          />
        </div>
      </div>

      <div class="flex items-center gap-2">
        <span class="text-xs text-[var(--color-text-secondary)]">Göster</span>
        <div class="w-20">
          <AtomsBaseSelect
            :model-value="props.limit"
            :options="limitOptions"
            size="sm"
            @update:model-value="handleLimitChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>
