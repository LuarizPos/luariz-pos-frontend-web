import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { ProductInput } from '@/types'

const { post } = vi.hoisted(() => ({ post: vi.fn() }))

vi.mock('@/api/client', () => ({
  api: { post },
  unwrap: (envelope: { API_LuarizPos: { Response: unknown } }) =>
    envelope.API_LuarizPos.Response,
}))

const { deleteProduct, fetchProducts, insertProduct, updateProduct } = await import(
  '@/api/products'
)

const envelope = <T>(response: T) => ({
  API_LuarizPos: { Response: response, Message: { Code: 200, ShortText: '' } },
})

const input = {
  name: 'Kopi Susu',
  id_category: 3,
  description: 'Es kopi',
  image: { fullEncoded: 'data:image/png;base64,AAA', image_blob: 'AAA', type: 'png', name: 'kopi' },
  price: 18000,
} as ProductInput

describe('products api', () => {
  beforeEach(() => {
    post.mockReset()
  })

  it('fetchProducts sends the show-all payload', async () => {
    post.mockResolvedValue({ data: envelope([{ id: 1 }]) })

    const products = await fetchProducts()

    expect(post).toHaveBeenCalledWith('/v1/get_product', {
      Product: { show_all: 1, id_product: 0 },
    })
    expect(products).toEqual([{ id: 1 }])
  })

  it('insertProduct locks field names, Number conversion and default stock', async () => {
    post.mockResolvedValue({ data: envelope([{ id: 42 }]) })

    const id = await insertProduct({
      ...input,
      id_category: '3' as unknown as number,
      price: '18000' as unknown as number,
    })

    expect(post).toHaveBeenCalledWith(
      '/v1/insert_product',
      {
        Product: [
          {
            name: 'Kopi Susu',
            id_category: 3,
            description: 'Es kopi',
            image: input.image,
            stock: 200,
            price: 18000,
          },
        ],
      },
      { timeout: 15000 },
    )
    expect(id).toBe(42)
  })

  it('updateProduct sends id_product and the edited fields', async () => {
    post.mockResolvedValue({ data: envelope([]) })

    await updateProduct(42, { ...input, stock: 7 })

    expect(post).toHaveBeenCalledWith(
      '/v1/update_product',
      {
        Product: [
          {
            id_product: 42,
            name: 'Kopi Susu',
            id_category: 3,
            description: 'Es kopi',
            image: input.image,
            stock: 7,
            price: 18000,
          },
        ],
      },
      { timeout: 15000 },
    )
  })

  it('deleteProduct sends one product with delete_all off', async () => {
    post.mockResolvedValue({ data: envelope([]) })

    await deleteProduct(42)

    expect(post).toHaveBeenCalledWith(
      '/v1/delete_product',
      { Product: [{ delete_all: 0, id_product: 42 }] },
      { timeout: 15000 },
    )
  })
})
