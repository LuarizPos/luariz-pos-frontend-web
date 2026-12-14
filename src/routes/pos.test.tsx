import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useCartStore } from '@/stores/cart'
import { useCatalogStore } from '@/stores/catalog'
import type { Category, Product } from '@/types'
import { PosPage } from './pos'

const products: Product[] = [
  { id: 1, id_category: 1, name: 'Kopi Susu', description: '', image: '', stock: 10, price: 20000 },
  { id: 2, id_category: 2, name: 'Roti Bakar', description: '', image: '', stock: 4, price: 15000 },
]
const categories: Category[] = [
  { id_category: 1, name: 'Minuman', total_product: 1 },
  { id_category: 2, name: 'Makanan', total_product: 1 },
]

vi.mock('@/queries/products', async () => {
  const actual = await vi.importActual<typeof import('@/queries/products')>('@/queries/products')
  return {
    ...actual,
    useProductsByCategory: (id: number | null) => ({
      data: id === null ? products : products.filter((p) => p.id_category === id),
      isPending: false,
      isSuccess: true,
      isError: false,
      error: null,
      refetch: vi.fn(),
    }),
  }
})

vi.mock('@/queries/categories', () => ({
  useCategories: () => ({ data: categories, isPending: false, isError: false }),
}))

function renderPos() {
  const router = createMemoryRouter([{ path: '/', element: <PosPage /> }])
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

describe('PosPage', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] })
    useCatalogStore.setState({ selectedCategoryId: null })
  })

  it('clicking a product adds it to the cart and shows the total', () => {
    renderPos()

    fireEvent.click(screen.getByRole('button', { name: /Kopi Susu/ }))

    expect(useCartStore.getState().items).toHaveLength(1)
    expect(screen.getByText('Rp 20.000', { selector: 'span.tabular-nums' })).toBeInTheDocument()
  })

  it('category filter filters products', () => {
    renderPos()

    fireEvent.click(screen.getByRole('button', { name: 'Makanan' }))

    expect(screen.getByRole('button', { name: /Roti Bakar/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Kopi Susu/ })).not.toBeInTheDocument()
  })

  it('increase button in cart increases quantity', () => {
    renderPos()
    fireEvent.click(screen.getByRole('button', { name: /Kopi Susu/ }))

    const cart = screen.getByRole('list')
    fireEvent.click(within(cart).getByRole('button', { name: 'Increase Kopi Susu' }))

    expect(useCartStore.getState().items[0].orderedItem).toBe(2)
  })
})
