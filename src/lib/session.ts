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

function readFrom(storage: Storage): Session | null {
  const stored = storage.getItem(SESSION_KEY)
  if (!stored) return null
  try {
    return JSON.parse(decode(stored)) as Session
  } catch {
    return null
  }
}

export function getSession(): Session | null {
  // Prefer current-tab session; fall back to remembered session.
  return readFrom(sessionStorage) ?? readFrom(localStorage)
}

export function setSession(session: Session, remember = false): void {
  const value = encode(JSON.stringify(session))
  // Clear both to avoid stale mixed state, then persist to chosen storage.
  sessionStorage.removeItem(SESSION_KEY)
  localStorage.removeItem(SESSION_KEY)
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(SESSION_KEY, value)
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY)
  localStorage.removeItem(SESSION_KEY)
}
