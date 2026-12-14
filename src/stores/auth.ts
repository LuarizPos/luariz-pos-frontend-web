import { create } from 'zustand'
import {
  clearSession as clearStoredSession,
  getSession,
  setSession as persistSession,
} from '@/lib/session'
import type { Session } from '@/types'

interface AuthState {
  session: Session | null
  setSession: (session: Session, remember?: boolean) => void
  clearSession: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  // Hydrate dari sessionStorage/localStorage (remember me) saat aplikasi dimuat
  session: getSession(),

  setSession: (session, remember = false) => {
    persistSession(session, remember)
    set({ session })
  },

  clearSession: () => {
    clearStoredSession()
    set({ session: null })
  },
}))

/** Selector: apakah pengguna sedang login */
export const selectIsLoggedIn = (state: AuthState): boolean => state.session !== null
