import type { Locale } from './locale'

export interface Signup {
  id: number
  email: string
  locale: Locale
  created_at: string
}

export interface SignupReport {
  signups: Signup[]
  counts: Record<Locale | 'total', number>
}
