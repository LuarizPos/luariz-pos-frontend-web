import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { getSession } from '@/lib/session'
import { useAuthStore } from '@/stores/auth'
import { AppSidebar } from './app-sidebar'

function renderSidebar() {
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<AppSidebar />} />
        <Route path="/login" element={<p>Halaman Login</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('AppSidebar', () => {
  beforeEach(() => {
    sessionStorage.clear()
    useAuthStore.setState({ session: null })
  })

  it('menu Kasir tampil sebagai menu aktif', () => {
    renderSidebar()

    const menuKasir = screen.getByRole('link', { name: 'Kasir' })
    expect(menuKasir).toHaveAttribute('aria-current', 'page')
    expect(menuKasir).toHaveClass('bg-primary')
  })

  it('tombol Keluar menghapus session lalu pindah ke /login', async () => {
    useAuthStore.getState().setSession({ role_id: 1, token: 't', email: 'a@b.c' })
    renderSidebar()

    fireEvent.click(screen.getByRole('button', { name: 'Keluar' }))

    expect(useAuthStore.getState().session).toBeNull()
    expect(getSession()).toBeNull()
    expect(sessionStorage.getItem('session')).toBeNull()
    expect(await screen.findByText('Halaman Login')).toBeInTheDocument()
  })
})
