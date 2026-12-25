export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface ToastMessage {
  id: string
  type: ToastType
  title: string
  message?: string
  duration: number
}

export interface ConfirmModalState {
  isOpen: boolean
  title: string
  message: string
  confirmText: string
  cancelText: string
}
