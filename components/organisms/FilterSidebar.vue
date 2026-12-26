<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type {
  Category,
  CategoryTreeNode,
  Collection,
  ProductSize
} from '~/types/catalog'

export interface FilterApplyPayload {
  minPrice: string
  maxPrice: string
  size: ProductSize | ''
  collection: string
  discount: boolean
  inStock: boolean
}

interface Props {
  categories: CategoryTreeNode[]
  collections: Collection[]
  activeCategory?: Category | null
  parentCategory?: Category | null
  childCategories?: Category[]
  minPrice?: string
  maxPrice?: string
  selectedSize?: ProductSize | ''
  selectedCollection?: string
  discountOnly?: boolean
  inStockOnly?: boolean
  showCategorySection?: boolean
  showExtendedFilters?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  activeCategory: null,
  parentCategory: null,
  childCategories: () => [],
  minPrice: '',
  maxPrice: '',
  selectedSize: '',
  selectedCollection: '',
  discountOnly: false,
  inStockOnly: false,
  showCategorySection: true,
  showExtendedFilters: false
})

const emit = defineEmits<{
  apply: [payload: FilterApplyPayload]
  clear: []
}>()

// FORMALAR ve BEBEK - ÇOCUK ÜRÜNLERİ ekran görüntülerindeki birebir liste
const STANDARD_APPAREL_SIZES: ProductSize[] = [
  'S',
  'M',
  'L',
  'XL',
  '2XL',
  '3XL',
  '4XL',
  '5XL',
  '116',
  '128',
  '140',
  '152',
  '164',
  'XS'
]

// KIŞLIK ekran görüntüsündeki birebir liste
const KISLIK_SIZES: ProductSize[] = ['S', 'M', 'L', 'XL', 'XXL', '3XL']

const localMinPrice = ref(props.minPrice)
const localMaxPrice = ref(props.maxPrice)
const localSize = ref<ProductSize | ''>(props.selectedSize)
const localCollection = ref(props.selectedCollection)
const localDiscount = ref(props.discountOnly)
const localInStock = ref(props.inStockOnly)
const priceError = ref('')

watch(
  () => [
    props.minPrice,
    props.maxPrice,
    props.selectedSize,
    props.selectedCollection,
    props.discountOnly,
    props.inStockOnly
  ],
  () => {
    localMinPrice.value = props.minPrice
    localMaxPrice.value = props.maxPrice
    localSize.value = props.selectedSize
    localCollection.value = props.selectedCollection
    localDiscount.value = props.discountOnly
    localInStock.value = props.inStockOnly
    priceError.value = ''
  }
)

const otherCategories = computed(() =>
  props.categories.filter(
    (c) =>
      c.slug !== props.activeCategory?.slug &&
      c.slug !== props.parentCategory?.slug
  )
)

const sizeConfig = computed<{ title: string; options: ProductSize[] } | null>(() => {
  const slug = props.activeCategory?.slug
  if (!slug) {
    return props.showExtendedFilters
      ? { title: 'Beden', options: STANDARD_APPAREL_SIZES }
      : null
  }
  if (slug === 'formalar' || slug === 'bebek-cocuk') {
    return { title: 'Beden', options: STANDARD_APPAREL_SIZES }
  }
  if (slug === 'kislik') {
    return { title: 'KIŞLIK BEDEN', options: KISLIK_SIZES }
  }
  // Alt dallar (SWEATSHİRT, SWEAT, HALFZİP, KOLEJ MONT, SOFTSHELL MONT, POLAR, YAĞMURLUK, Çakmaklar vb.) ve aksesuarlar
  return null
})

function toggleSize(size: ProductSize, checked: boolean): void {
  localSize.value = checked ? size : ''
}

function toggleCollection(slug: string, checked: boolean): void {
  localCollection.value = checked ? slug : ''
}

function handleApply(): void {
  priceError.value = ''
  const minTrim = localMinPrice.value.trim()
  const maxTrim = localMaxPrice.value.trim()

  const minVal = minTrim ? Number(minTrim) : undefined
  const maxVal = maxTrim ? Number(maxTrim) : undefined

  if (minVal !== undefined && (!Number.isFinite(minVal) || minVal < 0)) {
    priceError.value = 'En az fiyatı geçerli bir sayı olmalıdır.'
    return
  }
  if (maxVal !== undefined && (!Number.isFinite(maxVal) || maxVal < 0)) {
    priceError.value = 'En çok fiyatı geçerli bir sayı olmalıdır.'
    return
  }
  if (minVal !== undefined && maxVal !== undefined && minVal > maxVal) {
    priceError.value = 'En az değeri en çok değerinden büyük olamaz.'
    return
  }

  emit('apply', {
    minPrice: minTrim,
    maxPrice: maxTrim,
    size: localSize.value,
    collection: localCollection.value,
    discount: localDiscount.value,
    inStock: localInStock.value
  })
}

function handleClear(): void {
  localMinPrice.value = ''
  localMaxPrice.value = ''
  localSize.value = ''
  localCollection.value = ''
  localDiscount.value = false
  localInStock.value = false
  priceError.value = ''
  emit('clear')
}
</script>

<template>
  <aside class="w-full border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]">
    <div class="border-b border-[var(--color-border-subtle)] px-4 py-3">
      <h2 class="text-[15px] font-semibold text-[#111827]">Filtre</h2>
    </div>

    <div>
      <!-- Kategoriler -->
      <MoleculesAccordionSection
        v-if="props.showCategorySection && props.activeCategory"
        title="Kategoriler"
        :default-open="true"
      >
        <div class="space-y-2 text-[12px]">
          <NuxtLink
            v-if="props.parentCategory"
            :to="`/kategori/${props.parentCategory.slug}`"
            class="flex items-center gap-1 text-[#374151] transition-colors hover:text-[#111827]"
          >
            <AtomsBaseIcon name="chevron-left" :size="12" />
            <span>{{ props.parentCategory.name }}</span>
          </NuxtLink>

          <p class="font-medium text-[var(--color-brand-primary-text)]">
            {{ props.activeCategory.name }}
          </p>

          <ul v-if="props.childCategories.length > 0" class="space-y-1.5 pl-3 pt-0.5">
            <li v-for="child in props.childCategories" :key="child.slug">
              <NuxtLink
                :to="`/kategori/${child.slug}`"
                class="block text-[#374151] transition-colors hover:text-[#111827]"
              >
                {{ child.name }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </MoleculesAccordionSection>

      <!-- Diğer Kategoriler -->
      <MoleculesAccordionSection
        title="Diğer Kategoriler"
        :default-open="!props.showCategorySection || !props.activeCategory"
      >
        <ul class="space-y-1.5 text-[12px]">
          <li v-for="cat in otherCategories" :key="cat.slug">
            <NuxtLink
              :to="`/kategori/${cat.slug}`"
              class="block text-[#374151] transition-colors hover:text-[#111827]"
            >
              {{ cat.name }}
            </NuxtLink>
          </li>
        </ul>
      </MoleculesAccordionSection>

      <!-- Fiyat -->
      <MoleculesAccordionSection title="Fiyat" :default-open="true">
        <form class="space-y-2" @submit.prevent="handleApply">
          <div class="flex items-center gap-1.5">
            <div class="price-input-wrap min-w-0 flex-1">
              <AtomsBaseInput
                v-model="localMinPrice"
                type="number"
                min="0"
                size="sm"
                placeholder="En Az"
                aria-label="En az fiyat"
              />
            </div>
            <div class="price-input-wrap min-w-0 flex-1">
              <AtomsBaseInput
                v-model="localMaxPrice"
                type="number"
                min="0"
                size="sm"
                placeholder="En Çok"
                aria-label="En çok fiyat"
              />
            </div>
            <button
              type="submit"
              aria-label="Fiyata göre ara"
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[var(--color-brand-primary)] text-white transition-colors hover:bg-[var(--color-brand-primary-dark)]"
            >
              <AtomsBaseIcon name="search" :size="14" />
            </button>
          </div>
          <p v-if="priceError" class="text-[11px] text-[#f87171]" role="alert">
            {{ priceError }}
          </p>
        </form>
      </MoleculesAccordionSection>

      <!-- Beden / KIŞLIK BEDEN -->
      <MoleculesAccordionSection
        v-if="sizeConfig"
        :title="sizeConfig.title"
        :default-open="true"
      >
        <div class="space-y-1.5">
          <AtomsBaseCheckbox
            v-for="size in sizeConfig.options"
            :key="size"
            :model-value="localSize === size"
            :label="size"
            class="flex text-[12px]"
            @update:model-value="toggleSize(size, $event)"
          />
        </div>
      </MoleculesAccordionSection>

      <!-- Opsiyonel geniş filtreler: /arama ve /kampanyalar için -->
      <MoleculesAccordionSection
        v-if="props.showExtendedFilters && props.collections.length > 0"
        title="Seri / Koleksiyon"
        :default-open="false"
      >
        <div class="space-y-1.5">
          <AtomsBaseCheckbox
            v-for="col in props.collections"
            :key="col.slug"
            :model-value="localCollection === col.slug"
            :label="col.name"
            class="flex text-[12px]"
            @update:model-value="toggleCollection(col.slug, $event)"
          />
        </div>
      </MoleculesAccordionSection>

      <MoleculesAccordionSection
        v-if="props.showExtendedFilters"
        title="Kampanya & Stok"
        :default-open="false"
      >
        <div class="space-y-1.5">
          <AtomsBaseCheckbox
            v-model="localDiscount"
            label="Sadece İndirimdekiler"
            class="flex text-[12px]"
          />
          <AtomsBaseCheckbox
            v-model="localInStock"
            label="Stokta Olanlar"
            class="flex text-[12px]"
          />
        </div>
      </MoleculesAccordionSection>
    </div>

    <div class="flex items-center gap-2 border-t border-[var(--color-border-subtle)] px-4 py-3">
      <AtomsBaseButton variant="primary" size="sm" @click="handleApply">
        Filtrele
      </AtomsBaseButton>
      <AtomsBaseButton variant="secondary" size="sm" @click="handleClear">
        Temizle
      </AtomsBaseButton>
    </div>
  </aside>
</template>

<style scoped>
.price-input-wrap :deep(input) {
  width: 100%;
  min-width: 0;
  padding-left: 0.45rem;
  padding-right: 0.2rem;
  font-size: 12px;
}
</style>
