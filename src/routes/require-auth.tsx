import { Navigate, Outlet } from 'react-router-dom'
import { selectIsLoggedIn, useAuthStore } from '@/stores/auth'

/** Penjaga rute: tanpa session, pengguna dikirim ke /login. */
export function RequireAuth() {
  const isLoggedIn = useAuthStore(selectIsLoggedIn)
  return isLoggedIn ? <Outlet /> : <Navigate to="/login" replace />
}
