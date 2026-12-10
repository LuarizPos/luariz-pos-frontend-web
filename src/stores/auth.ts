import { create } from 'zustand'
import {
  clearSession as clearStoredSession,
  getSession,
  setSession as persistSession,
} from '@/lib/session'
import type { Session } from '@/types'

interface AuthState {
  session: Session | null
  setSession: (session: Session) => void
  clearSession: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  // Hydrate dari sessionStorage saat aplikasi dimuat
  session: getSession(),

  setSession: (session) => {
    persistSession(session)
    set({ session })
  },

  clearSession: () => {
    clearStoredSession()
    set({ session: null })
  },
}))

/** Selector: apakah pengguna sedang login */
export const selectIsLoggedIn = (state: AuthState): boolean => state.session !== null
