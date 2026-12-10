import type { Session } from '@/types'

const SESSION_KEY = 'session'

/** base64 UTF-8-safe (aman untuk karakter non-Latin1) */
function encode(value: string): string {
  const bytes = new TextEncoder().encode(value)
  let binary = ''
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary)
}

function decode(value: string): string {
  const binary = atob(value)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function getSession(): Session | null {
  const stored = sessionStorage.getItem(SESSION_KEY)
  if (!stored) return null
  try {
    return JSON.parse(decode(stored)) as Session
  } catch {
    return null
  }
}

export function setSession(session: Session): void {
  sessionStorage.setItem(SESSION_KEY, encode(JSON.stringify(session)))
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY)
}
