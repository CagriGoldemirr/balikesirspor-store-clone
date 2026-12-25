import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware(() => {
  const authStore = useAuthStore()
  if (import.meta.client) {
    authStore.hydrate?.()
  }
  if (authStore.isAuthenticated) {
    return navigateTo('/hesabim')
  }
})
