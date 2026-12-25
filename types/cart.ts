import type { ProductSize } from './catalog'

export interface CartItem {
  id: string
  productId: number
  sku: string
  slug: string
  name: string
  image: string
  price: number
  discountPrice: number | null
  size: ProductSize
  quantity: number
  maxStock: number
}

export type OrderStatus = 'hazirlaniyor' | 'kargoda' | 'teslim_edildi' | 'iptal'

export interface OrderItem {
  productId: number
  sku: string
  name: string
  image: string
  size: ProductSize
  unitPrice: number
  quantity: number
  lineTotal: number
}

export interface ShippingAddressSnapshot {
  title: string
  fullName: string
  phone: string
  city: string
  district: string
  addressLine: string
  postalCode: string
}

export interface Order {
  id: string
  orderNumber: string
  userId: string
  items: OrderItem[]
  subtotal: number
  shippingCost: number
  discountTotal: number
  total: number
  status: OrderStatus
  shippingAddress: ShippingAddressSnapshot
  paymentMethod: 'kredi_karti' | 'havale'
  createdAt: string
}
