import axios, { AxiosError } from 'axios'
import { clearSession, getSession } from '@/lib/session'
import type { ApiEnvelope, ApiMessage } from '@/types'

/**
 * Satu-satunya instance axios untuk seluruh aplikasi.
 * Base URL diambil dari environment Vite (VITE_BASEURL_SERVER).
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_BASEURL_SERVER,
})

const authorization = import.meta.env.VITE_AUTHORIZATION
if (authorization) {
  api.defaults.headers.Authorization = authorization
}

// Token diambil dari session per-request (framework lama membacanya sekali saat load).
api.interceptors.request.use((config) => {
  const session = getSession()
  if (session?.token) {
    config.headers.Token = session.token
  }
  return config
})

/** Token kedaluwarsa: hapus session lalu kembali ke halaman login. */
export function handleUnauthorized(error: { response?: { status?: number } }): void {
  if (error.response?.status !== 401) return

  clearSession()
  window.location.replace('/login')
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    handleUnauthorized(error)
    return Promise.reject(error)
  },
)

/** Error yang membawa pesan backend (Message.ShortText / Code) */
export class ApiError extends Error {
  code: number

  constructor(message: string, code: number) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

/**
 * Ambil Response dari envelope; lempar ApiError bila Code bukan 200.
 * Dipakai semua endpoint data (produk/kategori).
 */
export function unwrap<T>(envelope: ApiEnvelope<T>): T {
  const message = envelope.API_LuarizPos.Message
  if (message.Code !== 200) {
    throw new ApiError(message.ShortText || 'Terjadi kesalahan pada server', message.Code)
  }
  return envelope.API_LuarizPos.Response
}

/** Ambil Message dari envelope tanpa melempar (dipakai login/register). */
export function getMessage(envelope: ApiEnvelope<unknown>): ApiMessage {
  return envelope.API_LuarizPos.Message
}

/** Konversi error jadi pesan tampilan yang ramah (untuk UI). */
export function errorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const ax = error as AxiosError<ApiEnvelope<unknown>>
    const shortText = ax.response?.data?.API_LuarizPos?.Message?.ShortText
    if (shortText) return shortText
    if (!ax.response) return 'Tidak dapat terhubung ke server. Periksa koneksi Anda.'
  }
  if (error instanceof ApiError) return error.message
  return fallback
}
