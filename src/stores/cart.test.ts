import { describe, it, expect } from 'vitest'
import { useCartStore, selectSelectedIds, selectIsSelected, selectCartTotal } from '@/stores/cart'

interface Product {
  id: number
  id_category: number
  name: string
  description: string
  image: string
  stock: number
  price: number
}

describe('useCartStore', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] })
  })

  it('should start with an empty cart', () => {
    expect(useCartStore.getState().items).toEqual([])
  })

  it('toggleItem should add a product when it is not in the cart', () => {
    const product: Product = {
      id: 1,
      id_category: 10,
      name: 'Susu',
      description: 'UHT',
      image: '/su.png',
      stock: 10,
      price: 15000,
    }

    useCartStore.getState().toggleItem(product)

    expect(useCartStore.getState().items).toEqual([
      { ...product, orderedItem: 1 },
    ])
  })

  it('toggleItem should remove a product when it already exists', () => {
    const product: Product = {
      id: 2,
      id_category: 10,
      name: 'Roti',
      description: 'Manis',
      image: '/roti.png',
      stock: 5,
      price: 20000,
    }

    useCartStore.setState({ items: [{ ...product, orderedItem: 1 }] })
    useCartStore.getState().toggleItem(product)

    expect(useCartStore.getState().items).toEqual([])
  })

  it('removeItem should remove by id', () => {
    const product: Product = {
      id: 3,
      id_category: 10,
      name: 'Keju',
      description: 'Cheddar',
      image: '/keju.png',
      stock: 4,
      price: 25000,
    }

    useCartStore.setState({ items: [{ ...product, orderedItem: 1 }] })
    useCartStore.getState().removeItem(3)

    expect(useCartStore.getState().items).toEqual([])
  })

  it('setQuantity should update orderedItem with a minimum of 1', () => {
    const product: Product = {
      id: 4,
      id_category: 10,
      name: 'Teh',
      description: 'Manis',
      image: '/teh.png',
      stock: 20,
      price: 5000,
    }

    useCartStore.setState({ items: [{ ...product, orderedItem: 1 }] })
    useCartStore.getState().setQuantity(4, 0)

    expect(useCartStore.getState().items[0].orderedItem).toBe(1)
  })

  it('clear should empty the cart', () => {
    const product: Product = {
      id: 5,
      id_category: 10,
      name: 'Kopi',
      description: 'Tubruk',
      image: '/kopi.png',
      stock: 8,
      price: 12000,
    }

    useCartStore.setState({ items: [{ ...product, orderedItem: 2 }] })
    useCartStore.getState().clear()

    expect(useCartStore.getState().items).toEqual([])
  })

  it('selectors should reflect cart state', () => {
    const product: Product = {
      id: 6,
      id_category: 10,
      name: 'Sari',
      description: 'Tranquil',
      image: '/sari.png',
      stock: 3,
      price: 7000,
    }

    useCartStore.setState({ items: [{ ...product, orderedItem: 2 }] })

    expect(selectSelectedIds(useCartStore.getState())).toEqual([6])
    expect(selectIsSelected(6)(useCartStore.getState())).toBe(true)
    expect(selectIsSelected(99)(useCartStore.getState())).toBe(false)
    expect(selectCartTotal(useCartStore.getState())).toBe(14000)
  })
})
