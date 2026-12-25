import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const {
    firebaseApiKey,
    firebaseAuthDomain,
    firebaseProjectId,
    firebaseStorageBucket,
    firebaseMessagingSenderId,
    firebaseAppId
  } = config.public

  const isConfigured = Boolean(
    firebaseApiKey &&
      firebaseAuthDomain &&
      firebaseProjectId &&
      firebaseAppId
  )

  let firebaseApp: FirebaseApp | null = null
  let firebaseAuth: Auth | null = null
  let firebaseDb: Firestore | null = null

  if (isConfigured) {
    // HMR sırasında ikinci kez initializeApp çağrılmasını önler
    firebaseApp = getApps().length
      ? getApp()
      : initializeApp({
          apiKey: firebaseApiKey,
          authDomain: firebaseAuthDomain,
          projectId: firebaseProjectId,
          storageBucket: firebaseStorageBucket,
          messagingSenderId: firebaseMessagingSenderId,
          appId: firebaseAppId
        })
    firebaseAuth = getAuth(firebaseApp)
    firebaseDb = getFirestore(firebaseApp)
  }

  return {
    provide: {
      firebaseApp,
      firebaseAuth,
      firebaseDb,
      isFirebaseEnabled: isConfigured
    }
  }
})
