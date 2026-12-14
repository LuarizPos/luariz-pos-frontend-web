import { describe, it, expect, beforeEach, vi } from 'vitest'
import { unwrap, errorMessage, handleUnauthorized, ApiError } from '@/api/client'
import { getSession, setSession } from '@/lib/session'
import type { ApiEnvelope } from '@/types'

function envelope<T>(code: number, response: T, shortText = 'Pesan'): ApiEnvelope<T> {
  return { API_LuarizPos: { Response: response, Message: { Code: code, ShortText: shortText } } }
}

describe('handleUnauthorized', () => {
  beforeEach(() => {
    sessionStorage.clear()
    // jsdom tidak bisa navigasi; diamkan peringatannya
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  it('clears the session on 401 and keeps it on other errors', () => {
    setSession({ role_id: 1, token: 'token', email: 'a@b.c' })

    handleUnauthorized({ response: { status: 401 } })

    expect(getSession()).toBeNull()

    setSession({ role_id: 1, token: 'token', email: 'a@b.c' })
    handleUnauthorized({ response: { status: 500 } })

    expect(getSession()).not.toBeNull()
  })
})

describe('unwrap', () => {
  it('returns the response when Code is 200', () => {
    expect(unwrap(envelope(200, { id: 5 }))).toEqual({ id: 5 })
  })

  it('throws ApiError carrying the backend message and code', () => {
    const call = () => unwrap(envelope(400, null, 'Product not found'))

    expect(call).toThrow(ApiError)
    expect(call).toThrow('Product not found')
    try {
      call()
    } catch (error) {
      expect((error as ApiError).code).toBe(400)
    }
  })
})

describe('errorMessage', () => {
  it('uses the backend message when the server replies with an error', () => {
    const axiosError = Object.assign(new Error('Request failed'), {
      isAxiosError: true,
      response: { data: envelope(400, null, 'Insufficient stock') },
    })

    expect(errorMessage(axiosError, 'Failed')).toBe('Insufficient stock')
  })

  it('explains a network failure', () => {
    const networkError = Object.assign(new Error('Network Error'), { isAxiosError: true })

    expect(errorMessage(networkError, 'Failed')).toBe(
      'Could not connect to the server. Check your connection and try again.',
    )
  })

  it('passes through an ApiError message', () => {
    expect(errorMessage(new ApiError('Category is in use', 409), 'Failed')).toBe('Category is in use')
  })

  it('falls back for unknown errors', () => {
    expect(errorMessage(new Error('boom'), 'Could not save')).toBe('Could not save')
  })
})
