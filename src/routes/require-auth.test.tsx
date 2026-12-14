import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAuthStore } from '@/stores/auth'
import { RequireAuth } from './require-auth'

function renderGuard() {
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route element={<RequireAuth />}>
          <Route path="/" element={<p>Halaman POS</p>} />
        </Route>
        <Route path="/login" element={<p>Halaman Login</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('RequireAuth', () => {
  beforeEach(() => {
    sessionStorage.clear()
    useAuthStore.setState({ session: null })
  })

  it('mengarahkan ke /login bila tidak ada session', async () => {
    renderGuard()

    expect(await screen.findByText('Halaman Login')).toBeInTheDocument()
    expect(screen.queryByText('Halaman POS')).not.toBeInTheDocument()
  })

  it('menampilkan halaman POS bila ada session', async () => {
    useAuthStore.setState({ session: { role_id: 1, token: 't', email: 'a@b.c' } })
    renderGuard()

    expect(await screen.findByText('Halaman POS')).toBeInTheDocument()
  })
})
