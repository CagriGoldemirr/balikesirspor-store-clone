import { useCartStore } from '~/stores/cart'

export default defineNuxtRouteMiddleware(() => {
  const cartStore = useCartStore()
  if (import.meta.client) {
    cartStore.hydrate?.()
  }
  const count = cartStore.totalItems ?? cartStore.items?.length ?? 0
  if (count === 0) {
    return navigateTo('/sepet')
  }
})
