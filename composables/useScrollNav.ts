import { onBeforeUnmount, onMounted, ref } from 'vue'

export function useScrollNav() {
  const showNavBar = ref(true)
  let lastScrollY = 0
  let rafId: number | null = null

  function handleScroll(): void {
    if (rafId !== null) return
    rafId = window.requestAnimationFrame(() => {
      const y = Math.max(
        0,
        window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0
      )
      const delta = y - lastScrollY

      if (y <= 8) {
        showNavBar.value = true
      } else if (delta > 4 && y > 120) {
        showNavBar.value = false
      } else if (delta < 0) {
        showNavBar.value = true
      }

      lastScrollY = y
      rafId = null
    })
  }

  onMounted(() => {
    lastScrollY = Math.max(
      0,
      window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0
    )
    window.addEventListener('scroll', handleScroll, { passive: true })
  })

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', handleScroll)
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId)
      rafId = null
    }
  })

  return { showNavBar }
}
