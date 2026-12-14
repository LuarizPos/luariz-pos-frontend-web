import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Category, Product } from '@/types'
import { ProductsPage } from './products'

const products: Product[] = [
  { id: 1, id_category: 1, name: 'Kopi Susu', description: 'Es kopi', image: '', stock: 10, price: 20000 },
]
const categories: Category[] = [{ id_category: 1, name: 'Minuman', total_product: 1 }]

const { insertMutate, deleteMutate } = vi.hoisted(() => ({
  insertMutate: vi.fn(),
  deleteMutate: vi.fn(),
}))

vi.mock('@/queries/products', async () => {
  const actual = await vi.importActual<typeof import('@/queries/products')>('@/queries/products')
  return {
    ...actual,
    useProducts: () => ({ data: products, isPending: false, isSuccess: true, isError: false, refetch: vi.fn() }),
    useInsertProduct: () => ({
      mutate: insertMutate,
      isPending: false,
    }),
    useUpdateProduct: () => ({ mutate: vi.fn(), isPending: false }),
    useDeleteProduct: () => ({ mutate: deleteMutate, isPending: false }),
  }
})

vi.mock('@/queries/categories', () => ({
  useCategories: () => ({ data: categories, isPending: false, isError: false }),
}))

function renderProducts() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <ProductsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('ProductsPage', () => {
  beforeEach(() => {
    insertMutate.mockReset()
    deleteMutate.mockReset()
    insertMutate.mockImplementation((_input: unknown, options?: { onSuccess?: () => void }) =>
      options?.onSuccess?.(),
    )
    deleteMutate.mockImplementation((_id: unknown, options?: { onSuccess?: () => void }) =>
      options?.onSuccess?.(),
    )
  })

  it('shows the product list', () => {
    renderProducts()

    expect(screen.getByText('Product management')).toBeInTheDocument()
    expect(screen.getByText('Kopi Susu')).toBeInTheDocument()
    expect(screen.getByText('Minuman')).toBeInTheDocument()
  })

  it('adds a product without an image and sends an empty image payload', async () => {
    renderProducts()

    fireEvent.click(screen.getByRole('button', { name: /Add product/ }))
    fireEvent.change(screen.getByLabelText('Product name'), { target: { value: 'Es Teh' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: '1' } })
    fireEvent.change(screen.getByLabelText('Price (IDR)'), { target: { value: '5000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(insertMutate).toHaveBeenCalledTimes(1))
    const input = insertMutate.mock.calls[0][0]
    expect(input).toMatchObject({
      name: 'Es Teh',
      id_category: 1,
      price: 5000,
      image: { fullEncoded: '', image_blob: '', type: '', name: '' },
    })
  })

  it('deletes a product using its id', async () => {
    renderProducts()

    fireEvent.click(screen.getByRole('button', { name: 'Delete Kopi Susu' }))
    fireEvent.click(screen.getByRole('button', { name: 'Delete product' }))

    await waitFor(() => expect(deleteMutate).toHaveBeenCalledWith(1, expect.anything()))
  })
})
