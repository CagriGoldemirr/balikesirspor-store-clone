import { addDoc, collection, getDocs, query, where } from 'firebase/firestore'
import { ref } from 'vue'
import { useAuthStore } from '~/stores/auth'
import type { Order, OrderItem, OrderStatus, ShippingAddressSnapshot } from '~/types/cart'
import type { CartEntry } from '~/types/shop'
import { getClientFirebase } from '~/utils/firebase'

export interface CreateOrderPayload {
  items: CartEntry[]
  subtotal: number
  shippingCost: number
  discountTotal: number
  total: number
  shippingAddress: ShippingAddressSnapshot
  paymentMethod: 'kredi_karti' | 'havale'
}

export function useOrders() {
  const authStore = useAuthStore()
  const orders = ref<Order[]>([])
  const loading = ref(false)
  const error = ref('')

  function storageKey(uid: string): string {
    return `bs-store-orders-${uid}`
  }

  function readLocal(uid: string): Order[] {
    if (!import.meta.client) {
      return []
    }
    try {
      const raw = localStorage.getItem(storageKey(uid))
      if (!raw) {
        return []
      }
      const parsed: unknown = JSON.parse(raw)
      return Array.isArray(parsed) ? (parsed as Order[]) : []
    } catch {
      return []
    }
  }

  function writeLocal(uid: string, list: Order[]): void {
    if (!import.meta.client) {
      return
    }
    try {
      localStorage.setItem(storageKey(uid), JSON.stringify(list))
    } catch {
      // Depolama hatasında sessizce geç
    }
  }

  function generateOrderNumber(): string {
    const year = new Date().getFullYear()
    const suffix = Math.floor(100000 + Math.random() * 900000)
    return `BS-${year}-${suffix}`
  }

  async function loadOrders(): Promise<void> {
    authStore.hydrate()
    const uid = authStore.user?.id ?? 'guest'
    loading.value = true
    error.value = ''
    const fb = getClientFirebase()

    try {
      if (fb.enabled && fb.db && authStore.user?.id) {
        const q = query(collection(fb.db, 'orders'), where('userId', '==', authStore.user.id))
        const snap = await getDocs(q)
        const list: Order[] = snap.docs.map((d) => {
          const data = d.data()
          return {
            id: d.id,
            orderNumber: String(data.orderNumber ?? ''),
            userId: String(data.userId ?? ''),
            items: Array.isArray(data.items) ? (data.items as OrderItem[]) : [],
            subtotal: Number(data.subtotal ?? 0),
            shippingCost: Number(data.shippingCost ?? 0),
            discountTotal: Number(data.discountTotal ?? 0),
            total: Number(data.total ?? 0),
            status: (data.status as OrderStatus) ?? 'hazirlaniyor',
            shippingAddress: data.shippingAddress as ShippingAddressSnapshot,
            paymentMethod: data.paymentMethod === 'havale' ? 'havale' : 'kredi_karti',
            createdAt: String(data.createdAt ?? '')
          }
        })
        orders.value = list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      } else {
        orders.value = readLocal(uid).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      }
    } catch {
      error.value = 'Siparişler yüklenemedi.'
    } finally {
      loading.value = false
    }
  }

  async function createOrder(payload: CreateOrderPayload): Promise<Order | null> {
    authStore.hydrate()
    const uid = authStore.user?.id ?? 'guest'
    const orderNumber = generateOrderNumber()
    const createdAt = new Date().toISOString()

    const items: OrderItem[] = payload.items.map((entry) => {
      const unitPrice = entry.discountPrice ?? entry.price
      return {
        productId: entry.productId,
        sku: entry.sku,
        name: entry.name,
        image: entry.image,
        size: entry.size,
        unitPrice,
        quantity: entry.quantity,
        lineTotal: Math.round(unitPrice * entry.quantity * 100) / 100
      }
    })

    const baseData: Omit<Order, 'id'> = {
      orderNumber,
      userId: uid,
      items,
      subtotal: payload.subtotal,
      shippingCost: payload.shippingCost,
      discountTotal: payload.discountTotal,
      total: payload.total,
      status: 'hazirlaniyor',
      shippingAddress: payload.shippingAddress,
      paymentMethod: payload.paymentMethod,
      createdAt
    }

    const fb = getClientFirebase()
    try {
      if (fb.enabled && fb.db && authStore.user?.id) {
        const refDoc = await addDoc(collection(fb.db, 'orders'), baseData)
        const saved: Order = { ...baseData, id: refDoc.id }
        orders.value = [saved, ...orders.value]
        return saved
      }

      const saved: Order = { ...baseData, id: `ord-${Date.now()}` }
      const next = [saved, ...readLocal(uid)]
      writeLocal(uid, next)
      orders.value = next
      return saved
    } catch {
      error.value = 'Sipariş oluşturulamadı.'
      return null
    }
  }

  function getOrderByNumber(orderNumber: string): Order | null {
    return orders.value.find((order) => order.orderNumber === orderNumber) ?? null
  }

  function getOrderById(id: string): Order | null {
    return orders.value.find((order) => order.id === id) ?? null
  }

  return {
    orders,
    loading,
    error,
    loadOrders,
    createOrder,
    getOrderByNumber,
    getOrderById
  }
}
