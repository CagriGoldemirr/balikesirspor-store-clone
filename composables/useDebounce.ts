import { getCurrentScope, onScopeDispose, shallowRef, watch, type Ref, type ShallowRef } from 'vue'

export function useDebounce<T>(source: Ref<T>, delay = 300): ShallowRef<T> {
  const debounced = shallowRef<T>(source.value)
  let timer: ReturnType<typeof setTimeout> | null = null

  const clear = (): void => {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
  }

  watch(source, (nextValue) => {
    clear()
    timer = setTimeout(() => {
      debounced.value = nextValue
      timer = null
    }, delay)
  })

  if (getCurrentScope()) {
    onScopeDispose(clear)
  }

  return debounced
}

export function useDebounceFn<Args extends unknown[]>(
  fn: (...args: Args) => void,
  delay = 300
): { run: (...args: Args) => void; cancel: () => void } {
  let timer: ReturnType<typeof setTimeout> | null = null

  const cancel = (): void => {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
  }

  const run = (...args: Args): void => {
    cancel()
    timer = setTimeout(() => {
      fn(...args)
      timer = null
    }, delay)
  }

  if (getCurrentScope()) {
    onScopeDispose(cancel)
  }

  return { run, cancel }
}
