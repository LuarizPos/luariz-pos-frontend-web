import { useMutation } from '@tanstack/react-query'
import { login, logout, register } from '@/api/auth'
import type { LoginInput, RegisterInput } from '@/api/auth'
import { useAuthStore } from '@/stores/auth'
import type { AuthResult, Session } from '@/types'

/**
 * Login: mengembalikan hasil auth. Penyimpanan session dilakukan di komponen
 * (agar bisa menghormati pilihan "Remember me").
 */
export function useLogin() {
  return useMutation({
    mutationFn: (input: LoginInput) =>
      login(input) as Promise<AuthResult & { session?: Session }>,
  })
}

/** Logout: memanggil backend lalu membersihkan session lokal. */
export function useLogout() {
  const clearSession = useAuthStore((state) => state.clearSession)
  const email = useAuthStore((state) => state.session?.email)

  return useMutation({
    mutationFn: () => logout(email ?? ''),
    onSettled: () => clearSession(),
  })
}

export function useRegister() {
  return useMutation({
    mutationFn: (input: RegisterInput) => register(input),
  })
}
