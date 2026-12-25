import { computed, ref, type Ref } from 'vue'

export function useInfiniteCarousel<T>(items: Ref<readonly T[]>, cloneCount = 4) {
  const trackRef = ref<HTMLElement | null>(null)
  const isDragging = ref(false)
  let startX = 0
  let startScrollLeft = 0

  const effectiveCloneCount = computed(() => {
    const len = items.value.length
    if (len <= 1) return 0
    return Math.min(cloneCount, len)
  })

  // Sona gelindiğinde diğer taraftan devam hissi için baş/son pencereyi çoğalt
  const loopedItems = computed<T[]>(() => {
    const list = items.value
    const k = effectiveCloneCount.value
    if (k === 0) return [...list]
    return [...list.slice(-k), ...list, ...list.slice(0, k)]
  })

  function getSegmentWidth(): number {
    const el = trackRef.value
    const len = items.value.length
    if (!el || len === 0) return 0
    return el.scrollWidth / (len + effectiveCloneCount.value * 2) * len
  }

  function initScrollPosition(): void {
    const el = trackRef.value
    const k = effectiveCloneCount.value
    if (!el || k === 0) return
    const segWidth = getSegmentWidth()
    if (segWidth > 0 && el.scrollLeft === 0) {
      el.scrollLeft = (segWidth / items.value.length) * k
    }
  }

  function normalizeLoop(): void {
    const el = trackRef.value
    const len = items.value.length
    const k = effectiveCloneCount.value
    if (!el || len === 0 || k === 0) return

    const itemWidth = el.scrollWidth / (len + k * 2)
    const minBound = itemWidth * k
    const maxBound = itemWidth * (k + len)

    if (el.scrollLeft >= maxBound) {
      el.scrollLeft -= itemWidth * len
    } else if (el.scrollLeft < minBound - itemWidth * 0.5) {
      el.scrollLeft += itemWidth * len
    }
  }

  function slideBy(direction: -1 | 1, stepCards = 1): void {
    const el = trackRef.value
    const len = items.value.length
    const k = effectiveCloneCount.value
    if (!el) return

    if (k === 0) {
      el.scrollBy({ left: direction * 300 * stepCards, behavior: 'smooth' })
      return
    }

    const itemWidth = el.scrollWidth / (len + k * 2)
    el.scrollBy({ left: direction * itemWidth * stepCards, behavior: 'smooth' })
    window.setTimeout(normalizeLoop, 260)
  }

  function onPointerDown(e: PointerEvent): void {
    const el = trackRef.value
    if (!el) return
    isDragging.value = true
    startX = e.clientX
    startScrollLeft = el.scrollLeft
    el.setPointerCapture?.(e.pointerId)
  }

  function onPointerMove(e: PointerEvent): void {
    const el = trackRef.value
    if (!isDragging.value || !el) return
    const dx = e.clientX - startX
    el.scrollLeft = startScrollLeft - dx
    normalizeLoop()
  }

  function onPointerUp(e: PointerEvent): void {
    const el = trackRef.value
    if (!isDragging.value) return
    isDragging.value = false
    el?.releasePointerCapture?.(e.pointerId)
    normalizeLoop()
  }

  return {
    trackRef,
    loopedItems,
    isDragging,
    initScrollPosition,
    normalizeLoop,
    slideBy,
    onPointerDown,
    onPointerMove,
    onPointerUp
  }
}
