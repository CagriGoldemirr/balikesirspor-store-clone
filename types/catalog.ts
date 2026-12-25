export type ProductSize =
  | 'XS'
  | 'S'
  | 'M'
  | 'L'
  | 'XL'
  | 'XXL'
  | '2XL'
  | '3XL'
  | '4XL'
  | '5XL'
  | '116'
  | '128'
  | '140'
  | '152'
  | '164'
  | '4-5 Yaş'
  | '6-7 Yaş'
  | '8-9 Yaş'
  | '10-11 Yaş'
  | '12-13 Yaş'
  | 'Standart'

export type ProductFeaturedGroup = 'formalar' | 'atki' | 'kislik'

export type ProductSortOption = 'newest' | 'price_asc' | 'price_desc' | 'popular'

export interface ProductVariant {
  sku: string
  size: ProductSize
  stock: number
}

export interface Product {
  id: number
  sku: string
  slug: string
  name: string
  shortDescription: string
  description: string
  categorySlug: string
  parentCategorySlug: string | null
  collectionSlug: string
  price: number
  discountPrice: number | null
  discountRate: number
  currency: 'TRY'
  images: string[]
  variants: ProductVariant[]
  rating: number
  reviewCount: number
  inStock: boolean
  isNew: boolean
  isFeatured: boolean
  featuredGroups: ProductFeaturedGroup[]
  tags: string[]
  createdAt: string
}

export interface Category {
  id: number
  slug: string
  name: string
  description: string
  parentSlug: string | null
  image: string
  order: number
}

export interface CategoryTreeNode extends Category {
  children: Category[]
}

export interface Collection {
  id: number
  slug: string
  name: string
  description: string
  image: string
  order: number
}

export interface Campaign {
  id: number
  slug: string
  title: string
  subtitle: string
  description: string
  discountLabel: string
  bannerImage: string
  targetCollectionSlug: string | null
  targetCategorySlug: string | null
  minDiscountRate: number | null
  startDate: string
  endDate: string
  isActive: boolean
}

export interface Banner {
  id: number
  title: string
  subtitle: string
  ctaText: string
  ctaLink: string
  image: string
  position: 'hero' | 'mid' | 'promo'
  order: number
  isActive: boolean
}

export interface FilterQuery {
  category?: string
  collection?: string
  minPrice?: number
  maxPrice?: number
  size?: ProductSize
  discount?: boolean
  inStock?: boolean
  sort?: ProductSortOption
  page?: number
  limit?: number
  q?: string
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  pagination: PaginationMeta
}

export interface SearchSuggestion {
  id: number
  slug: string
  name: string
  categorySlug: string
  price: number
  discountPrice: number | null
  image: string
}

export interface CategoryDetailData {
  category: Category
  parent: Category | null
  children: Category[]
  products: Product[]
  pagination: PaginationMeta
}

export interface CollectionDetailData {
  collection: Collection
  products: Product[]
  pagination: PaginationMeta
}

export interface CampaignDetailData {
  campaign: Campaign
  products: Product[]
  pagination: PaginationMeta
}
