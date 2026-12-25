import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Product, ProductSize } from '~/types/catalog'
import type { CartEntry, CouponResult } from '~/types/shop'

const STORAGE_KEY = 'bs-store-cart'
export const FREE_SHIPPING_THRESHOLD = 5000
export const STANDARD_SHIPPING_FEE = 99

interface PersistedCart {
  items: CartEntry[]
  couponCode: string
}

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartEntry[]>([])
  const couponCode = ref('')
  const hydrated = ref(false)

  const totalItems = computed<number>(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0)
  )

  const subtotal = computed<number>(() =>
    items.value.reduce(
      (sum, item) => sum + (item.discountPrice ?? item.price) * item.quantity,
      0
    )
  )

  const remainingForFreeShipping = computed<number>(() =>
    Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal.value)
  )

  const shippingFee = computed<number>(() => {
    if (subtotal.value === 0 || subtotal.value >= FREE_SHIPPING_THRESHOLD) {
      return 0
    }
    return STANDARD_SHIPPING_FEE
  })

  const discountAmount = computed<number>(() => {
    const code = couponCode.value.trim().toLocaleUpperCase('tr-TR')
    if (code === 'BALKES10') {
      return Math.round(subtotal.value * 0.1 * 100) / 100
    }
    if (code === 'TARAFTAR1966' && subtotal.value >= 500) {
      return 100
    }
    return 0
  })

  const grandTotal = computed<number>(() =>
    Math.max(0, subtotal.value - discountAmount.value + shippingFee.value)
  )

  function persist(): void {
    if (!import.meta.client) {
      return
    }
    try {
      const payload: PersistedCart = {
        items: items.value,
        couponCode: couponCode.value
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Depolama erişim hatasında sessizce geç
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
      if (parsed && typeof parsed === 'object') {
        const data = parsed as Partial<PersistedCart>
        if (Array.isArray(data.items)) {
          items.value = data.items.filter(
            (entry): entry is CartEntry =>
              Boolean(entry) &&
              typeof entry === 'object' &&
              typeof entry.key === 'string' &&
              typeof entry.productId === 'number' &&
              typeof entry.quantity === 'number' &&
              entry.quantity > 0
          )
        }
        if (typeof data.couponCode === 'string') {
          couponCode.value = data.couponCode
        }
      }
    } catch {
      items.value = []
      couponCode.value = ''
    }
  }

  function addItem(
    product: Product,
    size?: ProductSize | 'Standart',
    quantity = 1
  ): boolean {
    const chosenVariant =
      (size ? product.variants.find((v) => v.size === size) : undefined) ??
      product.variants.find((v) => v.stock > 0) ??
      product.variants[0]

    const resolvedSize: ProductSize | 'Standart' =
      chosenVariant?.size ?? size ?? 'Standart'
    const resolvedStock = chosenVariant
      ? chosenVariant.stock
      : product.inStock
        ? 99
        : 0

    if (!product.inStock && resolvedStock <= 0) {
      return false
    }

    const maxStock = Math.max(1, resolvedStock)
    const qty = Math.max(1, Math.min(quantity, maxStock))
    const key = `${product.id}__${resolvedSize}`
    const existing = items.value.find((item) => item.key === key)

    if (existing) {
      existing.quantity = Math.min(existing.quantity + qty, maxStock)
      existing.maxStock = maxStock
    } else {
      items.value.push({
        key,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0] ?? '/images/placeholders/formalar.svg',
        price: product.price,
        discountPrice: product.discountPrice,
        size: resolvedSize,
        sku: chosenVariant?.sku ?? product.sku,
        quantity: qty,
        maxStock,
        inStock: product.inStock
      })
    }

    persist()
    return true
  }

  function updateQuantity(key: string, quantity: number): void {
    const target = items.value.find((item) => item.key === key)
    if (!target) {
      return
    }
    if (quantity <= 0) {
      removeItem(key)
      return
    }
    target.quantity = Math.min(quantity, target.maxStock)
    persist()
  }

  function removeItem(key: string): void {
    items.value = items.value.filter((item) => item.key !== key)
    if (items.value.length === 0) {
      couponCode.value = ''
    }
    persist()
  }

  function applyCoupon(rawCode: string): CouponResult {
    const code = rawCode.trim().toLocaleUpperCase('tr-TR')
    if (!code) {
      return { ok: false, message: 'Lütfen bir kupon kodu girin.' }
    }
    if (code === 'BALKES10') {
      couponCode.value = code
      persist()
      return { ok: true, message: '%10 indirim kuponu uygulandı.' }
    }
    if (code === 'TARAFTAR1966') {
      if (subtotal.value < 500) {
        return {
          ok: false,
          message: 'TARAFTAR1966 kuponu için sepet tutarı en az 500,00 ₺ olmalıdır.'
        }
      }
      couponCode.value = code
      persist()
      return { ok: true, message: '100,00 ₺ indirim kuponu uygulandı.' }
    }
    return {
      ok: false,
      message: 'Geçersiz kupon kodu. (Demo kodlar: BALKES10, TARAFTAR1966)'
    }
  }

  function removeCoupon(): void {
    couponCode.value = ''
    persist()
  }

  function clear(): void {
    items.value = []
    couponCode.value = ''
    persist()
  }

  return {
    items,
    couponCode,
    hydrated,
    totalItems,
    subtotal,
    remainingForFreeShipping,
    shippingFee,
    discountAmount,
    grandTotal,
    hydrate,
    addItem,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
    clear
  }
})
