import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { API_BASE_URL } from '~/composables/useApi'
import type {
  ApiResponse,
  Banner,
  Campaign,
  Category,
  CategoryTreeNode,
  Collection,
  Product,
  ProductFeaturedGroup
} from '~/types/catalog'

function extractErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message) {
    return err.message
  }
  return 'Katalog verileri yüklenirken bir hata oluştu.'
}

export const useCatalogStore = defineStore('catalog', () => {
  const categories = ref<CategoryTreeNode[]>([])
  const collections = ref<Collection[]>([])
  const campaigns = ref<Campaign[]>([])
  const banners = ref<Banner[]>([])
  const featuredByGroup = ref<Partial<Record<ProductFeaturedGroup, Product[]>>>({})

  const loading = ref(false)
  const error = ref<string | null>(null)
  const isCategoriesLoaded = ref(false)
  const isCollectionsLoaded = ref(false)

  const flatCategories = computed<Category[]>(() => {
    const result: Category[] = []
    for (const root of categories.value) {
      const { children, ...parentData } = root
      result.push(parentData)
      for (const child of children) {
        result.push(child)
      }
    }
    return result
  })

  const heroBanners = computed<Banner[]>(() =>
    banners.value.filter((banner) => banner.position === 'hero' && banner.isActive)
  )

  function getCategoryBySlug(slug: string): Category | undefined {
    return flatCategories.value.find((cat) => cat.slug === slug)
  }

  function getCollectionBySlug(slug: string): Collection | undefined {
    return collections.value.find((col) => col.slug === slug)
  }

  async function fetchCategories(force = false): Promise<CategoryTreeNode[]> {
    if (isCategoriesLoaded.value && !force) {
      return categories.value
    }
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<ApiResponse<CategoryTreeNode[]>>(`${API_BASE_URL}/categories`)
      categories.value = response.data
      isCategoriesLoaded.value = true
      return categories.value
    } catch (err: unknown) {
      error.value = extractErrorMessage(err)
      return categories.value
    } finally {
      loading.value = false
    }
  }

  async function fetchCollections(force = false): Promise<Collection[]> {
    if (isCollectionsLoaded.value && !force) {
      return collections.value
    }
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<ApiResponse<Collection[]>>(`${API_BASE_URL}/collections`)
      collections.value = response.data
      isCollectionsLoaded.value = true
      return collections.value
    } catch (err: unknown) {
      error.value = extractErrorMessage(err)
      return collections.value
    } finally {
      loading.value = false
    }
  }

  async function fetchCampaigns(): Promise<Campaign[]> {
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<ApiResponse<Campaign[]>>(`${API_BASE_URL}/campaigns`)
      campaigns.value = response.data
      return campaigns.value
    } catch (err: unknown) {
      error.value = extractErrorMessage(err)
      return campaigns.value
    } finally {
      loading.value = false
    }
  }

  async function fetchBanners(position?: Banner['position']): Promise<Banner[]> {
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<ApiResponse<Banner[]>>(`${API_BASE_URL}/banners`, {
        query: position ? { position } : undefined
      })
      if (!position) {
        banners.value = response.data
      }
      return response.data
    } catch (err: unknown) {
      error.value = extractErrorMessage(err)
      return []
    } finally {
      loading.value = false
    }
  }

  async function fetchFeatured(
    group: ProductFeaturedGroup,
    force = false
  ): Promise<Product[]> {
    const cached = featuredByGroup.value[group]
    if (cached && cached.length > 0 && !force) {
      return cached
    }
    error.value = null
    try {
      const response = await $fetch<ApiResponse<Product[]>>(
        `${API_BASE_URL}/products/featured`,
        { query: { type: group } }
      )
      featuredByGroup.value = {
        ...featuredByGroup.value,
        [group]: response.data
      }
      return response.data
    } catch (err: unknown) {
      error.value = extractErrorMessage(err)
      return []
    }
  }

  return {
    categories,
    collections,
    campaigns,
    banners,
    featuredByGroup,
    loading,
    error,
    isCategoriesLoaded,
    isCollectionsLoaded,
    flatCategories,
    heroBanners,
    getCategoryBySlug,
    getCollectionBySlug,
    fetchCategories,
    fetchCollections,
    fetchCampaigns,
    fetchBanners,
    fetchFeatured
  }
})
