import { describe, it, expect, beforeEach, vi } from 'vitest'

vi.resetModules()

function createSessionModule(sessionOverrides?: Partial<ReturnType<typeof import('@/lib/session').getSession>>) {
  return vi.doMock('@/lib/session', () => ({
    getSession: vi.fn(() => sessionOverrides ?? null),
    setSession: vi.fn(),
    clearSession: vi.fn(),
  }))
}

describe('useAuthStore', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('should initialize session from session storage', async () => {
    createSessionModule({ role_id: 1, token: 'token', email: 'a@b.c' })

    const { useAuthStore, selectIsLoggedIn } = await import('@/stores/auth')
    const store = useAuthStore.getState()

    expect(selectIsLoggedIn(store)).toBe(true)
  })

  it('should treat missing session as logged out', async () => {
    createSessionModule(null)

    const { useAuthStore, selectIsLoggedIn } = await import('@/stores/auth')
    const store = useAuthStore.getState()

    expect(selectIsLoggedIn(store)).toBe(false)
  })

  it('setSession should persist and update state', async () => {
    createSessionModule(null)

    const { useAuthStore, selectIsLoggedIn } = await import('@/stores/auth')
    const store = useAuthStore.getState()

    store.setSession({ role_id: 2, token: 't2', email: 'x@y.z' })

    const [, sessionModule] = await Promise.all([
      import('@/stores/auth'),
      import('@/lib/session'),
    ])

    expect(sessionModule.setSession).toHaveBeenCalled()
    expect(selectIsLoggedIn(useAuthStore.getState())).toBe(true)
  })
})
