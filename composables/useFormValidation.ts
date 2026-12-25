import { computed, ref } from 'vue'

export type FieldRule = (value: string) => string | null

export const validationRules = {
  required: (message = 'Bu alan zorunludur.'): FieldRule => {
    return (value: string) => (value.trim().length > 0 ? null : message)
  },

  email: (message = 'Geçerli bir e-posta adresi girin.'): FieldRule => {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return (value: string) => {
      const trimmed = value.trim()
      if (!trimmed) return null
      return pattern.test(trimmed) ? null : message
    }
  },

  minLength: (min: number, message?: string): FieldRule => {
    return (value: string) => {
      const trimmed = value.trim()
      if (!trimmed) return null
      return trimmed.length >= min ? null : (message ?? `En az ${min} karakter girmelisiniz.`)
    }
  },

  maxLength: (max: number, message?: string): FieldRule => {
    return (value: string) => {
      return value.trim().length <= max
        ? null
        : (message ?? `En fazla ${max} karakter girebilirsiniz.`)
    }
  },

  phone: (message = 'Geçerli bir telefon numarası girin (ör. 05XX XXX XX XX).'): FieldRule => {
    const pattern = /^(\+90|0)?5\d{9}$/
    return (value: string) => {
      const digits = value.replace(/[\s()-]/g, '')
      if (!digits) return null
      return pattern.test(digits) ? null : message
    }
  },

  matches: (getTarget: () => string, message = 'Girilen değerler eşleşmiyor.'): FieldRule => {
    return (value: string) => (value === getTarget() ? null : message)
  }
}

export function useFormValidation<T extends Record<string, string>>(
  schema: { [K in keyof T]?: FieldRule[] }
) {
  const errorMap = ref<Record<string, string>>({})

  const hasErrors = computed(() => Object.keys(errorMap.value).length > 0)

  function getError(field: keyof T): string | undefined {
    return errorMap.value[String(field)]
  }

  function clearError(field: keyof T): void {
    const key = String(field)
    if (!(key in errorMap.value)) return
    const next = { ...errorMap.value }
    delete next[key]
    errorMap.value = next
  }

  function clearAll(): void {
    errorMap.value = {}
  }

  function validateField(field: keyof T, value: string): boolean {
    const rules = schema[field] ?? []
    for (const rule of rules) {
      const result = rule(value)
      if (result !== null) {
        errorMap.value = {
          ...errorMap.value,
          [String(field)]: result
        }
        return false
      }
    }
    clearError(field)
    return true
  }

  function validateAll(values: T): boolean {
    const nextErrors: Record<string, string> = {}
    const keys = Object.keys(schema) as Array<keyof T>

    for (const key of keys) {
      const rules = schema[key] ?? []
      const value = values[key] ?? ''
      for (const rule of rules) {
        const result = rule(value)
        if (result !== null) {
          nextErrors[String(key)] = result
          break
        }
      }
    }

    errorMap.value = nextErrors
    return Object.keys(nextErrors).length === 0
  }

  return {
    errors: errorMap,
    hasErrors,
    getError,
    validateField,
    validateAll,
    clearError,
    clearAll
  }
}
