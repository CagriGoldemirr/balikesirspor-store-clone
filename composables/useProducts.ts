import { API_BASE_URL } from '~/composables/useApi'
import type {
  ApiResponse,
  FilterQuery,
  PaginatedResponse,
  Product,
  ProductFeaturedGroup,
  SearchSuggestion
} from '~/types/catalog'

function buildQueryParams(filters: FilterQuery): Record<string, string | number | boolean> {
  const query: Record<string, string | number | boolean> = {}
  if (filters.category) query.category = filters.category
  if (filters.collection) query.collection = filters.collection
  if (filters.minPrice !== undefined) query.minPrice = filters.minPrice
  if (filters.maxPrice !== undefined) query.maxPrice = filters.maxPrice
  if (filters.size) query.size = filters.size
  if (filters.discount !== undefined) query.discount = filters.discount
  if (filters.inStock !== undefined) query.inStock = filters.inStock
  if (filters.sort) query.sort = filters.sort
  if (filters.page !== undefined) query.page = filters.page
  if (filters.limit !== undefined) query.limit = filters.limit
  if (filters.q) query.q = filters.q
  return query
}

function getErrorStatusCode(err: unknown): number | undefined {
  if (typeof err !== 'object' || err === null) return undefined
  if ('statusCode' in err && typeof err.statusCode === 'number') {
    return err.statusCode
  }
  if (
    'response' in err &&
    typeof err.response === 'object' &&
    err.response !== null &&
    'status' in err.response &&
    typeof err.response.status === 'number'
  ) {
    return err.response.status
  }
  return undefined
}

export function useProducts() {
  async function listProducts(filters: FilterQuery = {}): Promise<PaginatedResponse<Product>> {
    return await $fetch<PaginatedResponse<Product>>(`${API_BASE_URL}/products`, {
      query: buildQueryParams(filters)
    })
  }

  async function getProductBySlug(slug: string): Promise<Product | null> {
    try {
      const response = await $fetch<ApiResponse<Product>>(`${API_BASE_URL}/products/${slug}`)
      return response.data
    } catch (err: unknown) {
      if (getErrorStatusCode(err) === 404) {
        return null
      }
      throw err
    }
  }

  async function getRelatedProducts(productId: number): Promise<Product[]> {
    const response = await $fetch<ApiResponse<Product[]>>(
      `${API_BASE_URL}/products/${productId}/related`
    )
    return response.data
  }

  async function getFeaturedProducts(type?: ProductFeaturedGroup): Promise<Product[]> {
    const response = await $fetch<ApiResponse<Product[]>>(`${API_BASE_URL}/products/featured`, {
      query: type ? { type } : undefined
    })
    return response.data
  }

  async function searchProducts(
    q: string,
    filters: Omit<FilterQuery, 'q'> = {}
  ): Promise<PaginatedResponse<Product>> {
    return await $fetch<PaginatedResponse<Product>>(`${API_BASE_URL}/search`, {
      query: buildQueryParams({ ...filters, q })
    })
  }

  async function getSearchSuggestions(q: string): Promise<SearchSuggestion[]> {
    const trimmed = q.trim()
    if (trimmed.length < 2) {
      return []
    }
    try {
      const response = await $fetch<ApiResponse<SearchSuggestion[]>>(
        `${API_BASE_URL}/search/suggestions`,
        { query: { q: trimmed } }
      )
      return response.data
    } catch {
      return []
    }
  }

  return {
    listProducts,
    getProductBySlug,
    getRelatedProducts,
    getFeaturedProducts,
    searchProducts,
    getSearchSuggestions
  }
}
