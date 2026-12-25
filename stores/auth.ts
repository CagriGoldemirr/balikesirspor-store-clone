import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { AuthActionResult, UserProfile } from '~/types/auth'

interface LocalAccountRecord extends UserProfile {
  demoToken: string
}

const ACCOUNTS_KEY = 'bs-store-demo-accounts'
const SESSION_KEY = 'bs-store-demo-session'

// Not: Yalnızca Faz 4 Firebase Authentication entegrasyonuna kadar geçici yerel doğrulamadır.
function encodeDemoCheck(email: string, password: string): string {
  const input = `${email.trim().toLocaleLowerCase('tr-TR')}::${password}`
  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0
  }
  return hash.toString(16)
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<UserProfile | null>(null)
  const hydrated = ref(false)

  const isAuthenticated = computed<boolean>(() => user.value !== null)

  function readAccounts(): LocalAccountRecord[] {
    if (!import.meta.client) {
      return []
    }
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY)
      if (!raw) {
        return []
      }
      const parsed: unknown = JSON.parse(raw)
      if (!Array.isArray(parsed)) {
        return []
      }
      return parsed.filter(
        (entry): entry is LocalAccountRecord =>
          Boolean(entry) &&
          typeof entry === 'object' &&
          typeof (entry as LocalAccountRecord).id === 'string' &&
          typeof (entry as LocalAccountRecord).email === 'string' &&
          typeof (entry as LocalAccountRecord).fullName === 'string' &&
          typeof (entry as LocalAccountRecord).demoToken === 'string'
      )
    } catch {
      return []
    }
  }

  function writeAccounts(records: LocalAccountRecord[]): void {
    if (!import.meta.client) {
      return
    }
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(records))
    } catch {
      // Depolama erişim hatasında sessizce geç
    }
  }

  function persistSession(profile: UserProfile | null): void {
    if (!import.meta.client) {
      return
    }
    try {
      if (profile) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(profile))
      } else {
        localStorage.removeItem(SESSION_KEY)
      }
    } catch {
      // Depolama erişim hatasında sessizce geç
    }
  }

  function hydrate(): void {
    if (!import.meta.client || hydrated.value) {
      return
    }
    hydrated.value = true
    try {
      const raw = localStorage.getItem(SESSION_KEY)
      if (!raw) {
        return
      }
      const parsed: unknown = JSON.parse(raw)
      if (
        parsed &&
        typeof parsed === 'object' &&
        typeof (parsed as UserProfile).id === 'string' &&
        typeof (parsed as UserProfile).email === 'string' &&
        typeof (parsed as UserProfile).fullName === 'string'
      ) {
        user.value = parsed as UserProfile
      }
    } catch {
      user.value = null
    }
  }

  function register(fullName: string, email: string, password: string): AuthActionResult {
    const normalizedEmail = email.trim().toLocaleLowerCase('tr-TR')
    const cleanedName = fullName.trim()
    const accounts = readAccounts()

    if (accounts.some((acc) => acc.email === normalizedEmail)) {
      return {
        ok: false,
        message: 'Bu e-posta adresi ile daha önce kayıt oluşturulmuş.'
      }
    }

    const record: LocalAccountRecord = {
      id: `demo-${Date.now()}`,
      fullName: cleanedName,
      email: normalizedEmail,
      createdAt: new Date().toISOString(),
      demoToken: encodeDemoCheck(normalizedEmail, password)
    }

    writeAccounts([record, ...accounts])
    const profile: UserProfile = {
      id: record.id,
      fullName: record.fullName,
      email: record.email,
      createdAt: record.createdAt
    }
    user.value = profile
    persistSession(profile)

    return {
      ok: true,
      message: 'Hesabınız oluşturuldu ve oturumunuz açıldı (yerel demo).'
    }
  }

  function login(email: string, password: string): AuthActionResult {
    const normalizedEmail = email.trim().toLocaleLowerCase('tr-TR')
    const accounts = readAccounts()
    const matched = accounts.find((acc) => acc.email === normalizedEmail)

    if (!matched || matched.demoToken !== encodeDemoCheck(normalizedEmail, password)) {
      return {
        ok: false,
        message: 'E-posta adresi veya şifre hatalı.'
      }
    }

    const profile: UserProfile = {
      id: matched.id,
      fullName: matched.fullName,
      email: matched.email,
      createdAt: matched.createdAt
    }
    user.value = profile
    persistSession(profile)

    return {
      ok: true,
      message: 'Giriş başarılı.'
    }
  }

  function logout(): void {
    user.value = null
    persistSession(null)
  }

  return {
    user,
    hydrated,
    isAuthenticated,
    hydrate,
    register,
    login,
    logout
  }
})
