import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where
} from 'firebase/firestore'
import { ref } from 'vue'
import { useAuthStore } from '~/stores/auth'
import type { Address } from '~/types/user'
import { getClientFirebase } from '~/utils/firebase'

export type AddressInput = Omit<Address, 'id'>

export function useAddresses() {
  const authStore = useAuthStore()
  const addresses = ref<Address[]>([])
  const loading = ref(false)
  const error = ref('')

  function storageKey(uid: string): string {
    return `bs-store-addresses-${uid}`
  }

  function readLocal(uid: string): Address[] {
    if (!import.meta.client) {
      return []
    }
    try {
      const raw = localStorage.getItem(storageKey(uid))
      if (!raw) {
        return []
      }
      const parsed: unknown = JSON.parse(raw)
      return Array.isArray(parsed) ? (parsed as Address[]) : []
    } catch {
      return []
    }
  }

  function writeLocal(uid: string, list: Address[]): void {
    if (!import.meta.client) {
      return
    }
    try {
      localStorage.setItem(storageKey(uid), JSON.stringify(list))
    } catch {
      // Depolama hatasında sessizce geç
    }
  }

  async function loadAddresses(): Promise<void> {
    authStore.hydrate()
    const uid = authStore.user?.id
    if (!uid) {
      addresses.value = []
      return
    }

    loading.value = true
    error.value = ''
    const fb = getClientFirebase()

    try {
      if (fb.enabled && fb.db) {
        const q = query(collection(fb.db, 'addresses'), where('userId', '==', uid))
        const snap = await getDocs(q)
        const list: Address[] = snap.docs.map((d) => {
          const data = d.data()
          return {
            id: d.id,
            title: String(data.title ?? ''),
            fullName: String(data.fullName ?? ''),
            phone: String(data.phone ?? ''),
            city: String(data.city ?? ''),
            district: String(data.district ?? ''),
            addressLine: String(data.addressLine ?? ''),
            postalCode: String(data.postalCode ?? ''),
            isDefault: Boolean(data.isDefault)
          }
        })
        addresses.value = list.sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
      } else {
        addresses.value = readLocal(uid).sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
      }
    } catch {
      error.value = 'Adresler yüklenemedi.'
    } finally {
      loading.value = false
    }
  }

  async function saveAddress(input: AddressInput, editId?: string): Promise<boolean> {
    const uid = authStore.user?.id
    if (!uid) {
      error.value = 'Oturum açık değil.'
      return false
    }

    error.value = ''
    const fb = getClientFirebase()
    const shouldBeDefault = input.isDefault || addresses.value.length === 0

    try {
      if (fb.enabled && fb.db) {
        if (shouldBeDefault) {
          for (const existing of addresses.value) {
            if (existing.isDefault && existing.id !== editId) {
              await updateDoc(doc(fb.db, 'addresses', existing.id), { isDefault: false })
            }
          }
        }
        const payload = { ...input, isDefault: shouldBeDefault, userId: uid }
        if (editId) {
          await updateDoc(doc(fb.db, 'addresses', editId), payload)
        } else {
          await addDoc(collection(fb.db, 'addresses'), {
            ...payload,
            createdAt: new Date().toISOString()
          })
        }
      } else {
        let next = readLocal(uid)
        if (shouldBeDefault) {
          next = next.map((item) => ({ ...item, isDefault: false }))
        }
        if (editId) {
          next = next.map((item) =>
            item.id === editId ? { ...input, isDefault: shouldBeDefault, id: editId } : item
          )
        } else {
          next = [{ ...input, isDefault: shouldBeDefault, id: `addr-${Date.now()}` }, ...next]
        }
        writeLocal(uid, next)
      }

      await loadAddresses()
      return true
    } catch {
      error.value = 'Adres kaydedilemedi.'
      return false
    }
  }

  async function deleteAddress(id: string): Promise<boolean> {
    const uid = authStore.user?.id
    if (!uid) {
      return false
    }
    const fb = getClientFirebase()
    try {
      if (fb.enabled && fb.db) {
        await deleteDoc(doc(fb.db, 'addresses', id))
      } else {
        const next = readLocal(uid).filter((item) => item.id !== id)
        writeLocal(uid, next)
      }
      await loadAddresses()
      return true
    } catch {
      error.value = 'Adres silinemedi.'
      return false
    }
  }

  async function setDefaultAddress(id: string): Promise<void> {
    const target = addresses.value.find((item) => item.id === id)
    if (!target) {
      return
    }
    await saveAddress(
      {
        title: target.title,
        fullName: target.fullName,
        phone: target.phone,
        city: target.city,
        district: target.district,
        addressLine: target.addressLine,
        postalCode: target.postalCode,
        isDefault: true
      },
      id
    )
  }

  return {
    addresses,
    loading,
    error,
    loadAddresses,
    saveAddress,
    deleteAddress,
    setDefaultAddress
  }
}
