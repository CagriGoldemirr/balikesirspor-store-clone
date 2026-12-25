export interface UserProfile {
  uid: string
  email: string
  fullName: string
  phone: string
  avatarUrl?: string
  createdAt: string
  updatedAt: string
}

export interface Address {
  id: string
  title: string
  fullName: string
  phone: string
  city: string
  district: string
  addressLine: string
  postalCode: string
  isDefault: boolean
}

export interface Review {
  id: string
  productId: number
  userId: string
  userName: string
  rating: number
  title: string
  comment: string
  createdAt: string
}
