import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Product } from '~/types/catalog'

export const useUiStore = defineStore('ui', () => {
  const isMobileFilterOpen = ref(false)
  const isMobileMenuOpen = ref(false)
  const isMiniCartOpen = ref(false)
  const quickViewProduct = ref<Product | null>(null)

  function openMobileFilter(): void {
    isMobileFilterOpen.value = true
  }

  function closeMobileFilter(): void {
    isMobileFilterOpen.value = false
  }

  function openQuickView(product: Product): void {
    quickViewProduct.value = product
  }

  function closeQuickView(): void {
    quickViewProduct.value = null
  }

  return {
    isMobileFilterOpen,
    isMobileMenuOpen,
    isMiniCartOpen,
    quickViewProduct,
    openMobileFilter,
    closeMobileFilter,
    openQuickView,
    closeQuickView
  }
})
