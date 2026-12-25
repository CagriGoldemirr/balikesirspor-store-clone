import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware((to) => {
  const authStore = useAuthStore()
  if (import.meta.client) {
    authStore.hydrate?.()
  }
  if (!authStore.isAuthenticated) {
    return navigateTo({
      path: '/giris',
      query: { redirect: to.fullPath }
    })
  }
})
