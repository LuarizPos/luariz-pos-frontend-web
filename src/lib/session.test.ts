import { describe, it, expect, beforeEach } from 'vitest'
import { getSession, setSession, clearSession } from '@/lib/session'

const session = { role_id: 2, token: 'abc', email: 'karyawan@toko.id' }

describe('session storage', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('returns null when nothing is stored', () => {
    expect(getSession()).toBeNull()
  })

  it('stores and reads back the session', () => {
    setSession(session)

    expect(getSession()).toEqual(session)
  })

  it('keeps non-Latin1 characters intact', () => {
    const unicode = { ...session, email: 'grüße@büro.öder' }

    setSession(unicode)

    expect(getSession()).toEqual(unicode)
  })

  it('returns null for corrupted data', () => {
    sessionStorage.setItem('session', 'not-base64-json')

    expect(getSession()).toBeNull()
  })

  it('clearSession removes the session', () => {
    setSession(session)
    clearSession()

    expect(getSession()).toBeNull()
  })
})
