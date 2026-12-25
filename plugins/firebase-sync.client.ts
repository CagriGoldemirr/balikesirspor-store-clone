import { doc, getDoc, setDoc } from 'firebase/firestore'
import { watch } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'
import type { Product } from '~/types/catalog'
import type { CartEntry } from '~/types/shop'
import { getClientFirebase } from '~/utils/firebase'

function clonePlain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:mounted', () => {
    const fb = getClientFirebase()
    if (!fb.enabled || !fb.db) {
      return
    }
    const db = fb.db

    const authStore = useAuthStore()
    const cartStore = useCartStore()
    const favoritesStore = useFavoritesStore()

    authStore.hydrate()
    cartStore.hydrate()
    favoritesStore.hydrate()

    let isPulling = false
    let cartTimer: ReturnType<typeof setTimeout> | null = null
    let favTimer: ReturnType<typeof setTimeout> | null = null

    async function pullUserCollections(uid: string): Promise<void> {
      isPulling = true
      try {
        const [cartSnap, favSnap] = await Promise.all([
          getDoc(doc(db, 'carts', uid)),
          getDoc(doc(db, 'favorites', uid))
        ])

        if (cartSnap.exists() && cartStore.items.length === 0) {
          const data = cartSnap.data()
          if (Array.isArray(data.items)) {
            cartStore.items = data.items as CartEntry[]
          }
          if (typeof data.couponCode === 'string') {
            cartStore.couponCode = data.couponCode
          }
        }

        if (favSnap.exists() && favoritesStore.items.length === 0) {
          const data = favSnap.data()
          if (Array.isArray(data.items)) {
            favoritesStore.items = data.items as Product[]
          }
        }
      } catch {
        // Ağ hatasında yerel veriyi koru
      } finally {
        isPulling = false
      }
    }

    watch(
      () => authStore.user?.id,
      (uid) => {
        if (uid) {
          void pullUserCollections(uid)
        }
      },
      { immediate: true }
    )

    watch(
      () => [cartStore.items, cartStore.couponCode] as const,
      () => {
        const uid = authStore.user?.id
        if (!uid || isPulling) {
          return
        }
        if (cartTimer) {
          clearTimeout(cartTimer)
        }
        cartTimer = setTimeout(() => {
          void setDoc(
            doc(db, 'carts', uid),
            {
              items: clonePlain(cartStore.items),
              couponCode: cartStore.couponCode,
              updatedAt: new Date().toISOString()
            },
            { merge: true }
          )
        }, 400)
      },
      { deep: true }
    )

    watch(
      () => favoritesStore.items,
      () => {
        const uid = authStore.user?.id
        if (!uid || isPulling) {
          return
        }
        if (favTimer) {
          clearTimeout(favTimer)
        }
        favTimer = setTimeout(() => {
          void setDoc(
            doc(db, 'favorites', uid),
            {
              items: clonePlain(favoritesStore.items),
              updatedAt: new Date().toISOString()
            },
            { merge: true }
          )
        }, 400)
      },
      { deep: true }
    )
  })
})
