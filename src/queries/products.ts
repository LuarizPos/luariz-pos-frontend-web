import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteProduct, fetchProducts, insertProduct, updateProduct } from '@/api/products'
import { errorMessage } from '@/api/client'
import type { ProductInput } from '@/types'

export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  })
}

/** Products filtered by category (cached list, filtered client-side) */
export function useProductsByCategory(id_category: number | null) {
  return useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
    select: (products) =>
      id_category === null
        ? products
        : products.filter((product) => product.id_category === id_category),
  })
}

export function useInsertProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ProductInput) => insertProduct(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  })
}

export function useUpdateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: ProductInput }) =>
      updateProduct(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  })
}

export function useDeleteProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteProduct(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
    onError: (error) => {
      console.error(errorMessage(error, 'Could not delete the product.'))
    },
  })
}
