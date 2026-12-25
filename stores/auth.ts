import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { AuthActionResult, UserProfile } from '~/types/auth'
import { getClientFirebase } from '~/utils/firebase'

interface LocalAccountRecord extends UserProfile {
  demoToken: string
}

const ACCOUNTS_KEY = 'bs-store-demo-accounts'
const SESSION_KEY = 'bs-store-demo-session'

function encodeDemoCheck(email: string, password: string): string {
  const input = `${email.trim().toLocaleLowerCase('tr-TR')}::${password}`
  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0
  }
  return hash.toString(16)
}

function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : ''

  switch (code) {
    case 'auth/email-already-in-use':
      return 'Bu e-posta adresi ile daha önce kayıt oluşturulmuş.'
    case 'auth/invalid-email':
      return 'Geçerli bir e-posta adresi girin.'
    case 'auth/weak-password':
      return 'Şifreniz en az 6 karakter olmalıdır.'
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-posta adresi veya şifre hatalı.'
    case 'auth/too-many-requests':
      return 'Çok fazla deneme yapıldı. Lütfen biraz bekleyip tekrar deneyin.'
    case 'auth/network-request-failed':
      return 'Ağ bağlantısı kurulamadı. İnternet bağlantınızı kontrol edin.'
    default:
      return 'İşlem sırasında bir hata oluştu. Lütfen tekrar deneyin.'
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<UserProfile | null>(null)
  const hydrated = ref(false)
  const authListenerBound = ref(false)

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
      // Depolama hatasında sessizce geç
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
      // Depolama hatasında sessizce geç
    }
  }

  async function syncProfileFromFirebase(
    fbUser: User,
    fallbackFullName?: string
  ): Promise<UserProfile> {
    const fb = getClientFirebase()
    const nowIso = new Date().toISOString()
    let fullName = fallbackFullName?.trim() || fbUser.displayName?.trim() || fbUser.email?.split('@')[0] || 'Üye'
    let createdAt = fbUser.metadata.creationTime || nowIso

    if (fb.db) {
      const userRef = doc(fb.db, 'users', fbUser.uid)
      const snapshot = await getDoc(userRef)
      if (snapshot.exists()) {
        const data = snapshot.data()
        if (typeof data.fullName === 'string' && data.fullName.trim()) {
          fullName = fallbackFullName?.trim() || data.fullName.trim()
        }
        if (typeof data.createdAt === 'string' && data.createdAt) {
          createdAt = data.createdAt
        }
      }
      await setDoc(
        userRef,
        {
          uid: fbUser.uid,
          email: fbUser.email ?? '',
          fullName,
          phone: snapshot.exists() && typeof snapshot.data().phone === 'string' ? snapshot.data().phone : '',
          createdAt,
          updatedAt: nowIso
        },
        { merge: true }
      )
    }

    const profile: UserProfile = {
      id: fbUser.uid,
      fullName,
      email: fbUser.email ?? '',
      createdAt
    }
    user.value = profile
    persistSession(profile)
    return profile
  }

  function bindFirebaseListener(): void {
    if (!import.meta.client || authListenerBound.value) {
      return
    }
    const fb = getClientFirebase()
    if (!fb.enabled || !fb.auth) {
      return
    }
    authListenerBound.value = true
    onAuthStateChanged(fb.auth, (fbUser) => {
      if (fbUser) {
        void syncProfileFromFirebase(fbUser)
      } else {
        user.value = null
        persistSession(null)
      }
    })
  }

  function hydrate(): void {
    if (!import.meta.client) {
      return
    }
    if (!hydrated.value) {
      hydrated.value = true
      try {
        const raw = localStorage.getItem(SESSION_KEY)
        if (raw) {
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
        }
      } catch {
        user.value = null
      }
    }
    bindFirebaseListener()
  }

  async function register(
    fullName: string,
    email: string,
    password: string
  ): Promise<AuthActionResult> {
    const normalizedEmail = email.trim().toLocaleLowerCase('tr-TR')
    const cleanedName = fullName.trim()
    const fb = getClientFirebase()

    if (fb.enabled && fb.auth) {
      try {
        const credential = await createUserWithEmailAndPassword(fb.auth, normalizedEmail, password)
        await updateProfile(credential.user, { displayName: cleanedName })
        await syncProfileFromFirebase(credential.user, cleanedName)
        return { ok: true, message: 'Hesabınız oluşturuldu ve oturumunuz açıldı.' }
      } catch (error) {
        return { ok: false, message: mapFirebaseAuthError(error) }
      }
    }

    // Fallback: .env boşken yerel demo kaydı
    const accounts = readAccounts()
    if (accounts.some((acc) => acc.email === normalizedEmail)) {
      return { ok: false, message: 'Bu e-posta adresi ile daha önce kayıt oluşturulmuş.' }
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

    return { ok: true, message: 'Hesabınız oluşturuldu ve oturumunuz açıldı (yerel demo).' }
  }

  async function login(email: string, password: string): Promise<AuthActionResult> {
    const normalizedEmail = email.trim().toLocaleLowerCase('tr-TR')
    const fb = getClientFirebase()

    if (fb.enabled && fb.auth) {
      try {
        const credential = await signInWithEmailAndPassword(fb.auth, normalizedEmail, password)
        await syncProfileFromFirebase(credential.user)
        return { ok: true, message: 'Giriş başarılı.' }
      } catch (error) {
        return { ok: false, message: mapFirebaseAuthError(error) }
      }
    }

    // Fallback: .env boşken yerel demo girişi
    const accounts = readAccounts()
    const matched = accounts.find((acc) => acc.email === normalizedEmail)
    if (!matched || matched.demoToken !== encodeDemoCheck(normalizedEmail, password)) {
      return { ok: false, message: 'E-posta adresi veya şifre hatalı.' }
    }

    const profile: UserProfile = {
      id: matched.id,
      fullName: matched.fullName,
      email: matched.email,
      createdAt: matched.createdAt
    }
    user.value = profile
    persistSession(profile)

    return { ok: true, message: 'Giriş başarılı.' }
  }

  async function logout(): Promise<void> {
    const fb = getClientFirebase()
    if (fb.enabled && fb.auth) {
      try {
        await signOut(fb.auth)
      } catch {
        // Çıkışta yerel oturumu her halükârda temizle
      }
    }
    user.value = null
    persistSession(null)
  }

  async function resetPassword(email: string): Promise<AuthActionResult> {
    const normalizedEmail = email.trim().toLocaleLowerCase('tr-TR')
    const fb = getClientFirebase()

    if (fb.enabled && fb.auth) {
      try {
        await sendPasswordResetEmail(fb.auth, normalizedEmail)
        return {
          ok: true,
          message: 'Eğer bu e-posta sistemde kayıtlıysa şifre sıfırlama bağlantısı gönderildi.'
        }
      } catch (error) {
        return { ok: false, message: mapFirebaseAuthError(error) }
      }
    }

    return {
      ok: true,
      message: `Eğer ${normalizedEmail} sistemde kayıtlıysa şifre sıfırlama bağlantısı gönderildi (demo simülasyon).`
    }
  }

  async function updateDisplayName(newFullName: string): Promise<AuthActionResult> {
    const cleaned = newFullName.trim()
    if (cleaned.length < 3) {
      return { ok: false, message: 'Ad soyad en az 3 karakter olmalıdır.' }
    }
    if (!user.value) {
      return { ok: false, message: 'Aktif oturum bulunamadı.' }
    }

    const fb = getClientFirebase()
    if (fb.enabled && fb.auth?.currentUser && fb.db) {
      try {
        await updateProfile(fb.auth.currentUser, { displayName: cleaned })
        await setDoc(
          doc(fb.db, 'users', fb.auth.currentUser.uid),
          { fullName: cleaned, updatedAt: new Date().toISOString() },
          { merge: true }
        )
      } catch (error) {
        return { ok: false, message: mapFirebaseAuthError(error) }
      }
    } else {
      const accounts = readAccounts().map((acc) =>
        acc.id === user.value?.id ? { ...acc, fullName: cleaned } : acc
      )
      writeAccounts(accounts)
    }

    const updated: UserProfile = { ...user.value, fullName: cleaned }
    user.value = updated
    persistSession(updated)
    return { ok: true, message: 'Profil bilgileriniz güncellendi.' }
  }

  return {
    user,
    hydrated,
    isAuthenticated,
    hydrate,
    register,
    login,
    logout,
    resetPassword,
    updateDisplayName
  }
})
