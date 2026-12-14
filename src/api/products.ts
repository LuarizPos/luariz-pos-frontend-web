import { api, unwrap } from './client'
import type { ApiEnvelope, Product, ProductInput } from '@/types'

const TIMEOUT = 15000

export async function fetchProducts(): Promise<Product[]> {
  const { data } = await api.post<ApiEnvelope<Product[]>>('/v1/get_product', {
    Product: { show_all: 1, id_product: 0 },
  })
  return unwrap(data)
}

export async function insertProduct(input: ProductInput): Promise<number> {
  const { data } = await api.post<ApiEnvelope<Array<{ id: number }>>>(
    '/v1/insert_product',
    {
      Product: [
        {
          name: input.name,
          id_category: Number(input.id_category),
          description: input.description,
          image: input.image,
          stock: input.stock ?? 200,
          price: Number(input.price),
        },
      ],
    },
    { timeout: TIMEOUT },
  )
  return unwrap(data)[0].id
}

export async function updateProduct(
  idProduct: number,
  input: ProductInput,
): Promise<void> {
  const { data } = await api.post<ApiEnvelope<unknown>>(
    '/v1/update_product',
    {
      Product: [
        {
          id_product: Number(idProduct),
          name: input.name,
          id_category: Number(input.id_category),
          description: input.description,
          image: input.image,
          stock: input.stock ?? 200,
          price: Number(input.price),
        },
      ],
    },
    { timeout: TIMEOUT },
  )
  unwrap(data)
}

export async function deleteProduct(idProduct: number): Promise<void> {
  const { data } = await api.post<ApiEnvelope<unknown>>(
    '/v1/delete_product',
    {
      Product: [{ delete_all: 0, id_product: Number(idProduct) }],
    },
    { timeout: TIMEOUT },
  )
  unwrap(data)
}
