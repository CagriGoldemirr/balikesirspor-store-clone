import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where
} from 'firebase/firestore'
import { ref } from 'vue'
import { useAuthStore } from '~/stores/auth'
import type { Review } from '~/types/user'
import { getClientFirebase } from '~/utils/firebase'

const LOCAL_REVIEWS_KEY = 'bs-store-reviews'

export interface CreateReviewPayload {
  productId: number
  rating: number
  title: string
  comment: string
}

export function useReviews() {
  const authStore = useAuthStore()
  const reviews = ref<Review[]>([])
  const loading = ref(false)
  const error = ref('')

  function readLocal(): Review[] {
    if (!import.meta.client) {
      return []
    }
    try {
      const raw = localStorage.getItem(LOCAL_REVIEWS_KEY)
      if (!raw) {
        return []
      }
      const parsed: unknown = JSON.parse(raw)
      return Array.isArray(parsed) ? (parsed as Review[]) : []
    } catch {
      return []
    }
  }

  function writeLocal(list: Review[]): void {
    if (!import.meta.client) {
      return
    }
    try {
      localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(list))
    } catch {
      // Depolama hatasında sessizce geç
    }
  }

  function mapDoc(id: string, data: Record<string, unknown>): Review {
    return {
      id,
      productId: Number(data.productId ?? 0),
      userId: String(data.userId ?? ''),
      userName: String(data.userName ?? 'Taraftar'),
      rating: Number(data.rating ?? 5),
      title: String(data.title ?? ''),
      comment: String(data.comment ?? ''),
      createdAt: String(data.createdAt ?? '')
    }
  }

  async function loadProductReviews(productId: number): Promise<void> {
    loading.value = true
    error.value = ''
    const fb = getClientFirebase()

    try {
      if (fb.enabled && fb.db) {
        const q = query(collection(fb.db, 'reviews'), where('productId', '==', productId))
        const snap = await getDocs(q)
        reviews.value = snap.docs
          .map((d) => mapDoc(d.id, d.data()))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      } else {
        reviews.value = readLocal()
          .filter((r) => r.productId === productId)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      }
    } catch {
      error.value = 'Yorumlar yüklenemedi.'
    } finally {
      loading.value = false
    }
  }

  async function loadUserReviews(): Promise<void> {
    authStore.hydrate()
    const uid = authStore.user?.id
    if (!uid) {
      reviews.value = []
      return
    }

    loading.value = true
    error.value = ''
    const fb = getClientFirebase()

    try {
      if (fb.enabled && fb.db) {
        const q = query(collection(fb.db, 'reviews'), where('userId', '==', uid))
        const snap = await getDocs(q)
        reviews.value = snap.docs
          .map((d) => mapDoc(d.id, d.data()))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      } else {
        reviews.value = readLocal()
          .filter((r) => r.userId === uid)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      }
    } catch {
      error.value = 'Yorumlarınız yüklenemedi.'
    } finally {
      loading.value = false
    }
  }

  async function addReview(payload: CreateReviewPayload): Promise<boolean> {
    authStore.hydrate()
    if (!authStore.user) {
      error.value = 'Yorum yazmak için giriş yapmalısınız.'
      return false
    }

    error.value = ''
    const baseData: Omit<Review, 'id'> = {
      productId: payload.productId,
      userId: authStore.user.id,
      userName: authStore.user.fullName,
      rating: Math.min(5, Math.max(1, Math.round(payload.rating))),
      title: payload.title.trim(),
      comment: payload.comment.trim(),
      createdAt: new Date().toISOString()
    }

    const fb = getClientFirebase()
    try {
      if (fb.enabled && fb.db) {
        const docRef = await addDoc(collection(fb.db, 'reviews'), baseData)
        reviews.value = [{ ...baseData, id: docRef.id }, ...reviews.value]
      } else {
        const created: Review = { ...baseData, id: `rev-${Date.now()}` }
        writeLocal([created, ...readLocal()])
        reviews.value = [created, ...reviews.value]
      }
      return true
    } catch {
      error.value = 'Yorum gönderilemedi.'
      return false
    }
  }

  async function deleteReview(reviewId: string): Promise<boolean> {
    authStore.hydrate()
    const fb = getClientFirebase()
    try {
      if (fb.enabled && fb.db) {
        await deleteDoc(doc(fb.db, 'reviews', reviewId))
      } else {
        writeLocal(readLocal().filter((r) => r.id !== reviewId))
      }
      reviews.value = reviews.value.filter((r) => r.id !== reviewId)
      return true
    } catch {
      error.value = 'Yorum silinemedi.'
      return false
    }
  }

  return {
    reviews,
    loading,
    error,
    loadProductReviews,
    loadUserReviews,
    addReview,
    deleteReview
  }
}
