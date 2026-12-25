export interface UserProfile {
  id: string
  fullName: string
  email: string
  createdAt: string
}

export interface AuthActionResult {
  ok: boolean
  message: string
}
