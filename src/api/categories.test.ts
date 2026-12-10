import { describe, it, expect, beforeEach, vi } from 'vitest'

const { post } = vi.hoisted(() => ({ post: vi.fn() }))

vi.mock('@/api/client', () => ({
  api: { post },
  unwrap: (envelope: { API_LuarizPos: { Response: unknown } }) =>
    envelope.API_LuarizPos.Response,
}))

const { deleteCategory, fetchCategories, insertCategory, updateCategory } = await import(
  '@/api/categories'
)

const envelope = <T>(response: T) => ({
  API_LuarizPos: { Response: response, Message: { Code: 200, ShortText: '' } },
})

describe('categories api', () => {
  beforeEach(() => {
    post.mockReset()
  })

  it('fetchCategories sends the show-all payload', async () => {
    post.mockResolvedValue({ data: envelope([{ id_category: 1, name: 'Minuman', total_product: 4 }]) })

    const categories = await fetchCategories()

    expect(post).toHaveBeenCalledWith('/v1/get_category', {
      Category: { show_all: 1, id_category: 0 },
    })
    expect(categories).toEqual([{ id_category: 1, name: 'Minuman', total_product: 4 }])
  })

  it('insertCategory sends name with total_product 0 and returns the new id', async () => {
    post.mockResolvedValue({ data: envelope([{ id_category: 9 }]) })

    const id = await insertCategory('Snack')

    expect(post).toHaveBeenCalledWith(
      '/v1/insert_category',
      { Category: [{ name: 'Snack', total_product: 0 }] },
      { timeout: 15000 },
    )
    expect(id).toBe(9)
  })

  it('updateCategory sends id_category and name', async () => {
    post.mockResolvedValue({ data: envelope([]) })

    await updateCategory(9, 'Snack Baru')

    expect(post).toHaveBeenCalledWith(
      '/v1/update_category',
      { Category: [{ id_category: 9, name: 'Snack Baru' }] },
      { timeout: 15000 },
    )
  })

  it('deleteCategory sends one category with delete_all off', async () => {
    post.mockResolvedValue({ data: envelope([]) })

    await deleteCategory(9)

    expect(post).toHaveBeenCalledWith(
      '/v1/delete_category',
      { Category: [{ delete_all: 0, id_category: 9 }] },
      { timeout: 15000 },
    )
  })
})
