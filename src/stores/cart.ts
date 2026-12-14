import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { CartItem, Product } from '@/types'

interface CartState {
  items: CartItem[]

  /** Klik kartu produk: bila belum ada -> tambah (qty 1), bila sudah ada -> hapus */
  toggleItem: (product: Product) => void
  removeItem: (id: number) => void
  setQuantity: (id: number, quantity: number) => void
  clear: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],

      toggleItem: (product) =>
        set((state) => {
          const exists = state.items.some((item) => item.id === product.id)
          if (exists) {
            return { items: state.items.filter((item) => item.id !== product.id) }
          }
          return { items: [...state.items, { ...product, orderedItem: 1 }] }
        }),

      removeItem: (id) =>
        set((state) => ({ items: state.items.filter((item) => item.id !== id) })),

      setQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, orderedItem: Math.max(1, quantity) } : item,
          ),
        })),

      clear: () => set({ items: [] }),
    }),
    { name: 'luariz-cart', storage: createJSONStorage(() => localStorage) },
  ),
)

/** Id produk yang sedang ada di keranjang (pengganti selectedProducts lama) */
export const selectSelectedIds = (state: CartState): number[] =>
  state.items.map((item) => item.id)

export const selectIsSelected =
  (id: number) =>
  (state: CartState): boolean =>
    state.items.some((item) => item.id === id)

/** Total belanja = harga x jumlah tiap item */
export const selectCartTotal = (state: CartState): number =>
  state.items.reduce((total, item) => total + item.price * item.orderedItem, 0)

/** Pengganti state.orders.orders di Redux */
export const selectOrders = (state: CartState): CartItem[] => state.items
