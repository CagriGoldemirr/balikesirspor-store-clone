import type { Auth } from 'firebase/auth'
import type { Firestore } from 'firebase/firestore'

export interface ClientFirebaseServices {
  auth: Auth | null
  db: Firestore | null
  enabled: boolean
}

export function getClientFirebase(): ClientFirebaseServices {
  if (!import.meta.client) {
    return { auth: null, db: null, enabled: false }
  }

  const nuxtApp = useNuxtApp()
  const auth = (nuxtApp.$firebaseAuth as Auth | null | undefined) ?? null
  const db = (nuxtApp.$firebaseDb as Firestore | null | undefined) ?? null
  const enabled = Boolean(nuxtApp.$isFirebaseEnabled) && auth !== null && db !== null

  return { auth, db, enabled }
}
