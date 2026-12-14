import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { logout as apiLogout } from '@/api/auth'
import { getSession } from '@/lib/session'
import { useAuthStore } from '@/stores/auth'
import { AppSidebar } from './app-sidebar'

vi.mock('@/api/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/api/auth')>()
  return { ...actual, logout: vi.fn() }
})

function renderSidebar(initialPath = '/dashboard') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="*" element={<AppSidebar />} />
          <Route path="/login" element={<p>Halaman Login</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('AppSidebar', () => {
  beforeEach(() => {
    sessionStorage.clear()
    useAuthStore.setState({ session: null })
  })

  it('Dashboard menu is active and first', () => {
    renderSidebar('/dashboard')

    const links = screen.getAllByRole('link')
    expect(links[0]).toHaveAccessibleName(/Dashboard/)
    expect(links[0]).toHaveAttribute('aria-current', 'page')
    expect(links[0]).toHaveClass('bg-primary')
    expect(screen.getByRole('link', { name: 'Register' })).toHaveAttribute('href', '/register')
  })

  it('Sign out asks for confirmation then clears session and redirects to /login', async () => {
    vi.mocked(apiLogout).mockResolvedValueOnce(undefined)
    useAuthStore.getState().setSession({ role_id: 1, token: 't', email: 'a@b.c' })
    renderSidebar('/dashboard')

    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Sign out?')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(useAuthStore.getState().session?.email).toBe('a@b.c')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    const dialog = screen.getByRole('dialog')
    const confirm = Array.from(dialog.querySelectorAll('button')).find((b) => b.textContent === 'Sign out')
    expect(confirm).toBeTruthy()
    fireEvent.click(confirm!)

    await screen.findByText('Halaman Login')
    expect(useAuthStore.getState().session).toBeNull()
    expect(getSession()).toBeNull()
    expect(sessionStorage.getItem('session')).toBeNull()
    expect(apiLogout).toHaveBeenCalledWith('a@b.c')
  })
})
