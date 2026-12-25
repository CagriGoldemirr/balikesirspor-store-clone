import type { ProductSize } from '~/types/catalog'

export interface CartEntry {
  key: string
  productId: number
  slug: string
  name: string
  image: string
  price: number
  discountPrice: number | null
  size: ProductSize | 'Standart'
  sku: string
  quantity: number
  maxStock: number
  inStock: boolean
}

export interface CouponResult {
  ok: boolean
  message: string
}
