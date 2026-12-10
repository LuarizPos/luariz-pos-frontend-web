import { useMutation } from '@tanstack/react-query'
import { login, logout, register } from '@/api/auth'
import type { LoginInput, RegisterInput } from '@/api/auth'
import { useAuthStore } from '@/stores/auth'
import type { AuthResult, Session } from '@/types'

/**
 * Login: menyimpan session (store + sessionStorage) hanya bila Code === 200.
 * Komponen membaca `data` untuk menampilkan pesan dan `isSuccess` untuk navigasi.
 */
export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession)

  return useMutation({
    mutationFn: (input: LoginInput) =>
      login(input) as Promise<AuthResult & { session?: Session }>,
    onSuccess: (result) => {
      if (result.code === 200 && result.session) {
        setSession(result.session)
      }
    },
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
