import type { ToastMessage, ToastType } from '~/types/ui'

interface ToastOptions {
  type: ToastType
  title: string
  message?: string
  duration?: number
}

const DEFAULT_DURATION = 3500
const activeTimers = new Map<string, ReturnType<typeof setTimeout>>()

function createToastId(): string {
  return `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function useToast() {
  const toasts = useState<ToastMessage[]>('app-toasts', () => [])

  function remove(id: string): void {
    const timer = activeTimers.get(id)
    if (timer !== undefined) {
      clearTimeout(timer)
      activeTimers.delete(id)
    }
    toasts.value = toasts.value.filter((item) => item.id !== id)
  }

  function clear(): void {
    for (const timer of activeTimers.values()) {
      clearTimeout(timer)
    }
    activeTimers.clear()
    toasts.value = []
  }

  function show(options: ToastOptions): string {
    const id = createToastId()
    const duration = options.duration ?? DEFAULT_DURATION
    const toast: ToastMessage = {
      id,
      type: options.type,
      title: options.title,
      message: options.message,
      duration
    }

    toasts.value = [...toasts.value, toast]

    if (import.meta.client && duration > 0) {
      const timer = setTimeout(() => {
        remove(id)
      }, duration)
      activeTimers.set(id, timer)
    }

    return id
  }

  function success(title: string, message?: string, duration?: number): string {
    return show({ type: 'success', title, message, duration })
  }

  function error(title: string, message?: string, duration?: number): string {
    return show({ type: 'error', title, message, duration })
  }

  function warning(title: string, message?: string, duration?: number): string {
    return show({ type: 'warning', title, message, duration })
  }

  function info(title: string, message?: string, duration?: number): string {
    return show({ type: 'info', title, message, duration })
  }

  return {
    toasts,
    show,
    success,
    error,
    warning,
    info,
    remove,
    clear
  }
}
