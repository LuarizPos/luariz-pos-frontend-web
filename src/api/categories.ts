import { api, unwrap } from './client'
import type { ApiEnvelope, Category } from '@/types'

const TIMEOUT = 15000

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await api.post<ApiEnvelope<Category[]>>('/v1/get_category', {
    Category: { show_all: 1, id_category: 0 },
  })
  return unwrap(data)
}

export async function insertCategory(name: string): Promise<number> {
  const { data } = await api.post<ApiEnvelope<Array<{ id_category: number }>>>(
    '/v1/insert_category',
    {
      Category: [{ name, total_product: 0 }],
    },
    { timeout: TIMEOUT },
  )
  return unwrap(data)[0].id_category
}

export async function updateCategory(
  idCategory: number,
  name: string,
): Promise<void> {
  const { data } = await api.post<ApiEnvelope<unknown>>(
    '/v1/update_category',
    {
      Category: [{ id_category: idCategory, name }],
    },
    { timeout: TIMEOUT },
  )
  unwrap(data)
}

export async function deleteCategory(idCategory: number): Promise<void> {
  const { data } = await api.post<ApiEnvelope<unknown>>(
    '/v1/delete_category',
    {
      Category: [{ delete_all: 0, id_category: idCategory }],
    },
    { timeout: TIMEOUT },
  )
  unwrap(data)
}
