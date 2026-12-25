import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Product } from '~/types/catalog'

const STORAGE_KEY = 'bs-store-favorites'

export const useFavoritesStore = defineStore('favorites', () => {
  const items = ref<Product[]>([])
  const hydrated = ref(false)

  const favoriteIds = computed<number[]>(() => items.value.map((p) => p.id))
  const totalCount = computed<number>(() => items.value.length)

  function persist(): void {
    if (!import.meta.client) {
      return
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value))
    } catch {
      // Depolama kotası dolarsa veya erişilemezse sessizce geç
    }
  }

  function hydrate(): void {
    if (!import.meta.client || hydrated.value) {
      return
    }
    hydrated.value = true
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) {
        return
      }
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        items.value = parsed.filter(
          (entry): entry is Product =>
            Boolean(entry) &&
            typeof entry === 'object' &&
            typeof (entry as Product).id === 'number' &&
            typeof (entry as Product).slug === 'string'
        )
      }
    } catch {
      items.value = []
    }
  }

  function isFavorite(productId: number): boolean {
    return items.value.some((p) => p.id === productId)
  }

  function add(product: Product): void {
    if (!isFavorite(product.id)) {
      items.value = [product, ...items.value]
      persist()
    }
  }

  function remove(productId: number): void {
    const next = items.value.filter((p) => p.id !== productId)
    if (next.length !== items.value.length) {
      items.value = next
      persist()
    }
  }

  function toggle(product: Product): boolean {
    if (isFavorite(product.id)) {
      remove(product.id)
      return false
    }
    add(product)
    return true
  }

  return {
    items,
    hydrated,
    favoriteIds,
    totalCount,
    hydrate,
    isFavorite,
    add,
    remove,
    toggle
  }
})
